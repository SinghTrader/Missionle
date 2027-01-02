import { motionValue } from "motion/react";
import { type Answer, type Prompt } from "../game/types";
import { judge } from "../game/answers";
import { currentDay } from "../game/calendar";
import { distanceOf, isOver, type Plan, type Round, SECONDS_PER_PROMPT } from "../game/mission";
import { type Tier, TIERS, tierFor } from "../game/tiers";
import { climbSeconds } from "../world/scale";
import { world } from "../world/world";
import { loadFlight, saveFlight } from "./logbook";
import { sound } from "./sound";

export type Phase =
  | "launch"
  /** The question is on screen, the clock is not running yet. */
  | "ready"
  | "answer"
  | "climb"
  | "reveal"
  | "results"
  /** The questions could not be downloaded. */
  | "offline";

export interface GameState {
  phase: Phase;
  /** The question on screen, counted from 0. */
  index: number;
  rounds: Round[];
  prompts: Prompt[] | null;
  /** Seconds until the clock starts. */
  count: number;
  deadline: number;
  typed: string;
  /** What happened to the last thing that was typed. `id` changes every time. */
  note: { id: number; text: string } | null;
  suggestion: Answer | null;
  /** The highest line the flying answer has passed. */
  passed: Tier | null;
}

let flown = 0;
const COUNT = 3;
/** A double tap on Enter should not skip what an answer was worth. */
const PAUSE = 500;

async function loadPrompts(plan: Plan): Promise<Prompt[]> {
  // The questions are by far the biggest part of the game, so they arrive separately.
  const { dailyPrompts, freePrompts } = await import("../game/schedule");
  if (plan.mode === "daily" || plan.mode === "archive") return dailyPrompts(plan.day);
  return freePrompts(plan.seed, currentDay(), plan.mode === "theme" ? plan.theme : undefined);
}

/** Starts the download early, while the player is still looking at the title. */
export const warmUp = () => void import("../game/schedule").catch(() => {});

/** One mission from launch pad to result. It keeps the time; the components only show it. */
export class Game {
  /** Distance from home in light-years. Changes every frame, so it lives outside the state. */
  readonly distance = motionValue(0);

  private state: GameState = {
    phase: "launch", index: 0, rounds: [], prompts: null, count: COUNT, deadline: 0,
    typed: "", note: null, suggestion: null, passed: null,
  };
  private listeners = new Set<() => void>();
  private timers: number[] = [];
  private closed = false;
  private lifted = -1;
  private revealedAt = 0;

  readonly key = ++flown;

  constructor(readonly plan: Plan) {
    const { rounds } = loadFlight(plan);
    this.state.rounds = rounds;
    if (isOver(rounds)) this.state.phase = "results";
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  get = () => this.state;

  private set(change: Partial<GameState>) {
    if (this.closed) return;
    this.state = { ...this.state, ...change };
    for (const listener of this.listeners) listener();
  }

  private after(seconds: number, run: () => void) {
    this.timers.push(window.setTimeout(run, Math.max(0, seconds * 1000)));
  }

  private stopClock() {
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers = [];
  }

  close() {
    this.stopClock();
    this.closed = true;
  }

  /** Starts a mission, or picks it up where it was left. */
  start = async () => {
    const { rounds, deadline } = loadFlight(this.plan);
    const index = rounds.length;
    this.distance.set(distanceOf(rounds));
    const loading = loadPrompts(this.plan).then(
      prompts => { this.set({ prompts }); return true; },
      () => { this.set({ phase: "offline" }); return false; },
    );
    if (isOver(rounds)) {
      this.set({ rounds, phase: "results" });
      void world.home();
      return;
    }

    this.set({ rounds, index, phase: "launch", typed: "", note: null });
    const fresh = index === 0 && deadline === undefined;
    if (fresh) sound.ignite();
    else world.resume(distanceOf(rounds));
    const arrived = fresh ? await world.launch(sound.liftoff) : true;
    if (!(await loading) || !arrived || this.closed) return;
    // The clock kept running while the player was away.
    if (deadline === undefined) this.ready(index);
    else this.open(index, deadline);
  };

  private ready(index: number) {
    this.stopClock();
    const deadline = Date.now() + (COUNT + SECONDS_PER_PROMPT) * 1000;
    saveFlight(this.plan, { rounds: this.state.rounds, deadline });
    this.set({ phase: "ready", index, count: COUNT, typed: "", note: null, suggestion: null, passed: null });
    for (let passed = 1; passed < COUNT; passed++) {
      this.after(passed, () => {
        sound.count();
        this.set({ count: COUNT - passed });
      });
    }
    this.after(COUNT, () => this.open(index, deadline));
  }

  private open(index: number, deadline: number) {
    this.stopClock();
    saveFlight(this.plan, { rounds: this.state.rounds, deadline });
    this.set({ phase: "answer", index, deadline });
    const left = (deadline - Date.now()) / 1000;
    if (left > SECONDS_PER_PROMPT - 1) sound.go();
    for (let second = 1; second <= 5; second++) if (left > second) this.after(left - second, sound.hurry);
    this.after(left, this.timeOut);
  }

  /** Whoever starts typing during the countdown is ready, so the clock starts as well. */
  private openNow = () => this.open(this.state.index, Date.now() + SECONDS_PER_PROMPT * 1000);

  type(typed: string) {
    const { phase } = this.state;
    if (phase === "ready" && typed) this.openNow();
    else if (phase !== "answer") return;
    this.set({ typed, note: null, suggestion: null });
  }

  /** What the Enter key and the main button do. */
  enter = () => {
    const { phase } = this.state;
    if (phase === "ready") this.openNow();
    else if (phase === "answer") this.submit();
    else if (phase === "reveal") this.next();
  };

  private prompt = () => this.state.prompts?.[this.state.index];

  private submit() {
    const { typed, suggestion, note } = this.state;
    const prompt = this.prompt();
    if (!prompt || !typed.trim()) return;
    if (suggestion) return this.accept(suggestion);
    const verdict = judge(prompt, typed);
    if (verdict.kind === "hit") return this.accept(verdict.answer);
    const id = (note?.id ?? 0) + 1;
    if (verdict.kind === "almost") {
      sound.almost();
      this.set({ suggestion: verdict.answer, note: { id, text: `did you mean “${verdict.spelling}”? press enter again` } });
    } else {
      sound.wrong();
      this.set({ note: { id, text: `“${typed.trim().slice(0, 30)}”: no signal. try again` } });
    }
  }

  /** Adds a round and saves it. Returns false when another tab is already further. */
  private finish(round: Round): boolean {
    this.stopClock();
    const rounds = [...this.state.rounds, round];
    if (saveFlight(this.plan, { rounds }).rounds !== rounds) {
      void this.start();
      return false;
    }
    this.set({ rounds, typed: "", note: null, suggestion: null, passed: null });
    return true;
  }

  private accept({ id, label, points }: Answer) {
    if (this.finish({ answer: id, label, points })) this.set({ phase: "climb" });
  }

  private timeOut = () => {
    const prompt = this.prompt();
    const typed = this.state.typed.trim();
    if (!prompt) return;
    // A good answer that only missed the Enter key still counts.
    const verdict = judge(prompt, typed);
    if (verdict.kind !== "miss") return this.accept(verdict.answer);
    if (!this.finish({ answer: null, label: typed.slice(0, 40), points: 0 })) return;
    sound.lost();
    world.reveal(null);
    this.revealedAt = Date.now();
    this.set({ phase: "reveal" });
  };

  /** Called once the answer is on screen, with its width, because its engines hang under both ends. */
  lift = async (width: number) => {
    const { index, rounds, phase } = this.state;
    const round = rounds[index];
    if (phase !== "climb" || this.lifted === index || !round) return;
    this.lifted = index;
    if (!world.calm) sound.climb(climbSeconds(round.points));
    const arrived = await world.climb({
      from: distanceOf(rounds.slice(0, index)),
      points: round.points,
      width,
      onTravel: ly => this.distance.set(ly),
      onPass: tier => {
        if (!world.calm) sound.pass(TIERS.indexOf(tier));
        this.set({ passed: tier });
      },
    });
    if (!arrived || this.closed) return;
    const tier = tierFor(round.points);
    world.reveal(tier);
    sound.reveal(tier ? TIERS.indexOf(tier) : 0);
    this.revealedAt = Date.now();
    this.set({ phase: "reveal" });
  };

  private next() {
    if (Date.now() - this.revealedAt < PAUSE) return;
    const { rounds } = this.state;
    sound.click();
    if (isOver(rounds)) {
      sound.done();
      this.set({ phase: "results" });
      void world.home();
      return;
    }
    void world.cruise(distanceOf(rounds));
    this.ready(rounds.length);
  }
}
