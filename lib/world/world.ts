import { type Tier, TIERS } from "../game/tiers";
import { Backdrop } from "./backdrop";
import { Ink, type Ladder, type Page } from "./ink";
import { FLAME, Particles, SMOKE } from "./particles";
import { clamp, lerp, plot, rgb, smoothstep, threshold } from "./pixels";
import { climbEase, climbSeconds, easeInOut, easeOut, grain, heightAt, lyAt, LY_PER_POINT, ORBIT } from "./scale";
import { Scenery, type View } from "./scenery";
import { sprites } from "./sprites";
import { paintTrophy, TROPHY_SIZE } from "./trophies";

/** What the pilot is doing, which decides where it wants to be. */
type Mode = "pad" | "launch" | "cruise" | "climb" | "reveal" | "return" | "away";

interface Climb {
  /** Where the answer takes off, in light-years. */
  from: number;
  points: number;
  /** Width of the answer on screen, so its engines sit under both ends. */
  width: number;
  onTravel: (ly: number) => void;
  onPass: (tier: Tier) => void;
}

/** Where the camera looks: a height in the world, and how far down the screen that height should be. */
const PAD_ANCHOR = 0.64;
const CRUISE_ANCHOR = 0.6;
/** How far down the screen the answer flies. The answer itself is an element placed by the page. */
export const ANSWER_ANCHOR = 0.5;
const TROPHY_ANCHOR = 0.3;
/** Width of the glow around a running engine, in art pixels. */
const HALO = 92;

const CHATTER = ["beep!", "boop!", "wheee!", "think weird!", "nice view", "are we there yet?", "hi!"];

class World {
  /** Skips flights and shaking for players who asked for less movement, here or on their device. */
  calm = false;
  private wantsCalm = false;
  private devicePrefersCalm = false;

  private screen?: CanvasRenderingContext2D;
  private page?: Page;
  private size = { width: 0, height: 0, visible: 0, grain: 4 };
  private backdrop?: Backdrop;
  private scenery?: Scenery;
  private ink?: Ink;
  private halo?: HTMLCanvasElement;
  private particles = new Particles();

  private mode: Mode = "pad";
  private place = { height: 0, anchor: PAD_ANCHOR };
  private ground = Infinity;
  private visible = 0;
  private speed = 0;
  private shake = 0;
  private flash = 0;
  private veil = 0;
  private engine = 0;
  private ruler = 0;
  private words = 0;
  private here = 0;
  private ladder: Ladder | null = null;
  private answerWidth = 200;
  private trophy: { tier: Tier; born: number } | null = null;
  /** The booster stands on the pad until a launch takes it along. */
  private booster = { rise: 0, shown: true, flying: false };
  private pilot = { x: 0, y: 0, vx: 0, vy: 0, spin: 0, side: 1 };
  private bubble = { text: "", until: 0 };

  private time = 0;
  private frame = 0;
  private last = 0;
  private job: { run: (seconds: number) => boolean; stop: () => void } | null = null;

  /** Starts drawing. Returns the function that stops it again. */
  attach(scene: HTMLCanvasElement, ink: HTMLCanvasElement): () => void {
    const resize = () => this.resize(scene, ink);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onCalm = () => {
      this.devicePrefersCalm = calm.matches;
      this.setCalm(this.wantsCalm);
    };
    onCalm();
    resize();
    this.visible = this.size.visible;
    this.landPilot();

    const observer = new ResizeObserver(resize);
    observer.observe(scene);
    window.visualViewport?.addEventListener("resize", resize);
    calm.addEventListener("change", onCalm);
    const tick = (now: number) => {
      const seconds = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.step(seconds);
      this.draw();
      this.frame = requestAnimationFrame(tick);
    };
    this.last = performance.now();
    this.frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(this.frame);
      observer.disconnect();
      window.visualViewport?.removeEventListener("resize", resize);
      calm.removeEventListener("change", onCalm);
      this.job?.stop();
      this.screen = undefined;
    };
  }

  setCalm(wanted: boolean) {
    this.wantsCalm = wanted;
    this.calm = wanted || this.devicePrefersCalm;
  }

  private resize(scene: HTMLCanvasElement, ink: HTMLCanvasElement) {
    const width = scene.clientWidth;
    const height = scene.clientHeight;
    const visible = Math.min(height, window.visualViewport?.height ?? height);
    const changed = width !== this.size.width || height !== this.size.height || !this.screen;
    this.size = { width, height, visible, grain: grain(width, height) };
    if (!changed || !width || !height) return;

    const columns = Math.ceil(width / this.size.grain);
    const rows = Math.ceil(height / this.size.grain);
    scene.width = columns;
    scene.height = rows;
    scene.style.setProperty("--wide", `${columns * this.size.grain}px`);
    scene.style.setProperty("--high", `${rows * this.size.grain}px`);
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    ink.width = width * sharp;
    ink.height = height * sharp;
    const ctx = ink.getContext("2d");
    this.screen = scene.getContext("2d") ?? undefined;
    if (!ctx || !this.screen) return;
    ctx.scale(sharp, sharp);
    this.screen.imageSmoothingEnabled = false;
    this.page = { ctx, width, height, y: this.toScreen };
    this.backdrop = new Backdrop(columns, rows, this.size.grain);
    this.scenery = new Scenery(columns, rows);
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-pixel").trim();
    this.ink = new Ink(family || "monospace");
    this.halo = plot(HALO, HALO, (x, y) => {
      const light = 1 - Math.hypot(x - HALO / 2, y - HALO / 2) / (HALO / 2);
      return light > 0 && light ** 1.5 > threshold(x, y) ? rgb("#ffb36b") : null;
    });
  }

  /* Places */

  private toScreen = (height: number) => this.place.anchor * this.visible + this.place.height - height;
  private camera = () => this.place.height + this.place.anchor * this.visible - this.size.height / 2;
  private padTop = () => sprites().booster.height * this.size.grain;

  /** Keeps the rocket above this point of the screen while it is on the pad. */
  setGround(y: number) {
    this.ground = y;
  }

  private padAnchor = () => (this.visible ? Math.min(PAD_ANCHOR, (this.ground - 10) / this.visible) : PAD_ANCHOR);

  /* Moves. Each one resolves when it is over, and straight away when a newer move takes its place. */

  private run(seconds: number, update: (t: number) => void): Promise<boolean> {
    this.job?.stop();
    if (!this.screen) {
      update(1);
      return Promise.resolve(true);
    }
    return new Promise(resolve => {
      let passed = 0;
      this.job = {
        run: step => {
          passed += step;
          update(Math.min(1, passed / seconds));
          if (passed < seconds) return true;
          resolve(true);
          return false;
        },
        stop: () => resolve(false),
      };
    });
  }

  /** Changes places behind a short fade instead of flying there. */
  private async cut(change: () => void): Promise<boolean> {
    if (!(await this.run(0.16, t => { this.veil = t; }))) return false;
    change();
    return this.run(0.24, t => { this.veil = 1 - t; });
  }

  /** From the launch pad to the edge of the solar system, where distance starts to count. */
  async launch(onLiftoff: () => void): Promise<boolean> {
    this.trophy = null;
    this.ladder = null;
    this.here = 0;
    if (this.calm) {
      onLiftoff();
      if (!(await this.cut(() => this.settle("cruise", ORBIT, CRUISE_ANCHOR)))) return false;
      return this.run(2.9, () => {});
    }
    if (this.mode !== "pad") {
      // Already in space: a second flight starts from wherever the camera is.
      this.mode = "cruise";
      const from = { ...this.place };
      onLiftoff();
      return this.run(3.3, t => this.glide(from, ORBIT, CRUISE_ANCHOR, easeInOut(t)));
    }

    this.mode = "launch";
    this.booster.flying = true;
    const pad = { ...this.place };
    const warmUp = await this.run(0.95, t => {
      this.engine = t * 1.15;
      this.shake = t * 1.5;
    });
    if (!warmUp) return false;
    onLiftoff();
    let free = false;
    const flown = await this.run(2.45, t => {
      this.glide(pad, ORBIT, CRUISE_ANCHOR, easeInOut(clamp(t * 1.02)));
      this.shake = 2.2 * (1 - t) ** 2;
      const drop = Math.max(0, t - 0.66);
      this.booster.rise = 150 * smoothstep(0, 0.42, t) - drop * drop * 9000;
      this.engine = drop ? 0 : 1.3;
      if (!free && drop) {
        free = true;
        this.mode = "cruise";
        this.pilot.vy = -260;
        const { x, y } = this.pilot;
        this.particles.burst(x, this.heightOn(y + 40), 46, 240, SMOKE);
      }
    });
    if (flown) this.booster.shown = false;
    this.engine = this.shake = 0;
    return flown;
  }

  /** Sends an answer up. The further it gets, the more lines it passes. */
  async climb({ from, points, width, onTravel, onPass }: Climb): Promise<boolean> {
    const to = from + points * LY_PER_POINT;
    this.ladder = { from, passed: 0, since: [] };
    this.trophy = null;
    this.answerWidth = width;
    this.pilot.side = this.pilot.x < 0 ? -1 : 1;
    this.mode = "climb";
    const pass = (ly: number) => {
      const next = this.ladder && TIERS[this.ladder.passed];
      if (!this.ladder || !next || next.points > points || ly < from + next.points * LY_PER_POINT - 0.6) return;
      this.ladder.passed++;
      this.ladder.since.push(this.time);
      if (!this.calm) this.sparkle(next.color);
      onPass(next);
    };

    if (this.calm) {
      const arrived = await this.cut(() => {
        this.settle("climb", heightAt(to), ANSWER_ANCHOR);
        this.here = to;
        onTravel(to);
        for (let index = 0; index < TIERS.length; index++) pass(to);
      });
      return arrived && this.run(0.5, () => {});
    }

    const start = { ...this.place };
    const arrived = await this.run(climbSeconds(points), t => {
      this.here = lerp(from, to, climbEase(t));
      this.place = {
        height: lerp(start.height, heightAt(this.here), smoothstep(0, 0.12, t)),
        anchor: lerp(start.anchor, ANSWER_ANCHOR, smoothstep(0, 0.2, t)),
      };
      this.engine = smoothstep(0, 0.08, t) * (1.15 - 0.95 * smoothstep(0.5, 0.97, t));
      onTravel(this.here);
      pass(this.here);
    });
    this.engine = 0;
    return arrived;
  }

  /** Shows what the answer was worth. Null means nothing ever left the ground. */
  reveal(tier: Tier | null) {
    this.mode = "reveal";
    this.engine = 0;
    this.trophy = tier && { tier, born: this.time };
    if (this.calm) return;
    const middle = this.heightOn(this.visible * TROPHY_ANCHOR);
    if (!tier) {
      this.particles.burst(this.pilot.x, this.heightOn(this.pilot.y), 26, 90, SMOKE);
      this.pilot.spin = 1;
      return;
    }
    const big = tier.points >= 85;
    this.particles.burst(0, middle, 30 + tier.points * 1.4, 180 + tier.points * 3, ["#ffffff", tier.color, tier.color, "#4a2f7a"]);
    if (big) this.shake = 2.4;
    if (tier.id === "supernova") {
      this.flash = 1;
      this.shake = 5;
      this.particles.burst(0, middle, 220, 760, FLAME);
    }
  }

  /** Clears the stage for the next question. */
  cruise(ly: number): Promise<boolean> {
    this.mode = "cruise";
    this.trophy = null;
    this.ladder = null;
    this.here = ly;
    const from = { ...this.place };
    return this.run(this.calm ? 0.01 : 0.9, t => this.glide(from, heightAt(ly), CRUISE_ANCHOR, easeInOut(t)));
  }

  /** Puts everything in place at once, for a mission that is picked up halfway. */
  resume(ly: number) {
    this.here = ly;
    this.trophy = null;
    this.ladder = null;
    this.job?.stop();
    this.settle("cruise", heightAt(ly), CRUISE_ANCHOR);
  }

  /** Brings the pilot back to the launch pad. */
  async home(): Promise<boolean> {
    if (this.mode === "pad") return true;
    this.trophy = null;
    this.ladder = null;
    const land = () => {
      this.settle("pad", 0, this.padAnchor());
      this.landPilot();
    };
    if (this.calm) return this.cut(land);
    this.mode = "return";
    this.booster = { rise: 0, shown: true, flying: false };
    const from = { ...this.place };
    const seconds = clamp(1.3 + from.height / 2600, 1.3, 5);
    const arrived = await this.run(seconds, t => {
      this.glide(from, 0, this.padAnchor(), easeInOut(t));
      this.here = Math.max(0, lyAt(this.place.height));
      this.pilot.x = lerp(this.pilot.x, 0, smoothstep(0.4, 1, t));
    });
    if (arrived) land();
    return arrived;
  }

  /** A quiet spot among the stars for every page that is not the game. */
  away(): Promise<boolean> {
    const spot = ORBIT + 420;
    if (this.mode === "away") return Promise.resolve(true);
    this.trophy = null;
    this.ladder = null;
    this.booster = { rise: 0, shown: this.place.height < 400, flying: false };
    if (this.calm) return this.cut(() => this.settle("away", spot, 0.5));
    this.mode = "away";
    const from = { ...this.place };
    return this.run(1.5, t => this.glide(from, spot, 0.5, easeInOut(t)));
  }

  /** Taps on the pilot make it loop and say something. Returns whether it was hit. */
  poke(x: number, y: number): boolean {
    const close = Math.hypot(x - this.size.width / 2 - this.pilot.x, y - this.pilot.y) < 15 * this.size.grain;
    if (!close || this.time < this.bubble.until - 0.9) return false;
    if (!this.calm && this.mode !== "pad") this.pilot.spin = 1;
    this.bubble = { text: CHATTER[Math.floor(Math.random() * CHATTER.length)], until: this.time + 1.6 };
    return true;
  }

  private glide(from: { height: number; anchor: number }, height: number, anchor: number, amount: number) {
    this.place = { height: lerp(from.height, height, amount), anchor: lerp(from.anchor, anchor, amount) };
  }

  private settle(mode: Mode, height: number, anchor: number) {
    this.mode = mode;
    this.place = { height, anchor };
    this.booster = { rise: 0, shown: mode === "pad", flying: false };
    this.engine = this.shake = 0;
    this.particles.clear();
  }

  private landPilot() {
    this.pilot = { x: 0, y: this.padPilot(), vx: 0, vy: 0, spin: 0, side: 1 };
  }

  /** Screen position of the foot of the booster: with the camera while it flies, otherwise on the pad. */
  private boosterFoot = () => this.toScreen(this.booster.flying ? this.place.height : 0) - this.booster.rise;
  private padPilot = () => this.boosterFoot() - this.padTop() - (sprites().pilot.height / 2 - 1) * this.size.grain;
  private heightOn = (y: number) => this.toScreen(0) - y;

  private sparkle(color: string) {
    const y = this.heightOn(this.visible * this.place.anchor);
    for (let index = 0; index < 22; index++) {
      const x = (Math.random() - 0.5) * this.answerWidth * 1.4;
      this.particles.add(x, y, x * 1.4, 60 + Math.random() * 200, 0.4 + Math.random() * 0.4, Math.random() < 0.4 ? 2 : 1, ["#ffffff", color, color]);
    }
  }

  /* Every frame */

  private step(seconds: number) {
    if (!this.screen) return;
    this.time += seconds;
    this.visible = Math.abs(this.size.visible - this.visible) < 1
      ? this.size.visible
      : lerp(this.visible, this.size.visible, clamp(seconds * 12));
    if (this.mode === "pad") this.place.anchor = this.padAnchor();
    const before = this.camera();
    const { job } = this;
    if (job && !job.run(seconds) && this.job === job) this.job = null;
    const speed = seconds ? (this.camera() - before) / seconds : 0;
    this.speed = lerp(this.speed, speed, clamp(seconds * 14));

    const playing = this.mode === "cruise" || this.mode === "climb" || this.mode === "reveal";
    const flying = this.mode === "climb" || this.mode === "return";
    const ease = clamp(seconds * 5);
    // On a phone the answer bar needs the full width.
    const ruled = playing && !(this.mode === "cruise" && this.size.width < 700);
    this.ruler = lerp(this.ruler, ruled ? 1 : 0, ease);
    this.words = lerp(this.words, flying ? 1 : 0, ease);
    this.shake = Math.max(0, this.shake - seconds * 3);
    this.flash = Math.max(0, this.flash - seconds * 1.4);
    this.pilot.spin = Math.max(0, this.pilot.spin - seconds * 1.3);
    this.movePilot(seconds);
    this.burn(Math.max(0, this.speed * seconds));
    this.particles.step(seconds);
  }

  /** The pilot floats after its goal on a spring, so it always trails a little behind. */
  private movePilot(seconds: number) {
    const { pilot, time, visible, size } = this;
    if (this.mode === "pad" || this.mode === "launch") {
      pilot.x = 0;
      pilot.y = this.padPilot();
      pilot.vx = pilot.vy = 0;
      return;
    }
    const wide = Math.min(size.width * 0.34, 330);
    // On a phone the answer bar is where the pilot would be, and the keyboard is not far below that.
    const deep = size.width < 700 ? Math.max(visible * 0.82, Math.min(345, visible - 34)) : visible * 0.66;
    const goals: Record<Exclude<Mode, "pad" | "launch">, [x: number, y: number]> = {
      cruise: [Math.sin(time * 0.46) * wide, deep + Math.sin(time * 1.1) * 14],
      climb: [
        pilot.side * Math.min(this.answerWidth / 2 + 46, size.width / 2 - 34) + Math.sin(time * 2.6) * 7,
        visible * this.place.anchor - 12 + Math.sin(time * 3.3) * 9,
      ],
      reveal: [pilot.side * Math.min(190, size.width * 0.34) + Math.sin(time * 0.9) * 16, visible * TROPHY_ANCHOR + Math.cos(time * 1.2) * 20],
      return: [pilot.x, Math.min(visible * 0.42, this.padPilot())],
      away: [Math.sin(time * 0.3) * size.width * 0.42, size.height * 0.84 + Math.sin(time * 0.9) * 18],
    };
    const [x, y] = goals[this.mode];
    const pull = this.mode === "climb" ? 46 : this.mode === "return" ? 70 : 14;
    const drag = 2 * Math.sqrt(pull) * 0.72;
    pilot.vx += ((x - pilot.x) * pull - pilot.vx * drag) * seconds;
    pilot.vy += ((y - pilot.y) * pull - pilot.vy * drag) * seconds;
    pilot.x += pilot.vx * seconds;
    pilot.y += pilot.vy * seconds;
  }

  private burn(travelled: number) {
    if (this.calm) return;
    const { pilot, size } = this;
    const scale = size.grain;
    const below = (y: number) => this.heightOn(y);
    if (this.mode === "pad") {
      // A little steam, because rockets do that.
      if (Math.random() < 0.12) this.particles.add((Math.random() < 0.5 ? -1 : 1) * 9 * scale, 8 * scale, (Math.random() - 0.5) * 60, 14, 1.5, 2, SMOKE);
      return;
    }
    if (this.booster.shown && this.engine > 0 && this.mode === "launch") {
      const nozzle = below(this.boosterFoot());
      for (const side of [-4, 4]) this.particles.jet(side * scale, nozzle, this.engine * 1.35, 4 * scale, travelled);
      if (nozzle < 260) {
        for (let index = 0; index < 5; index++) {
          const push = (Math.random() < 0.5 ? -1 : 1) * (80 + Math.random() * 330) * this.engine;
          this.particles.add(Math.sign(push) * 6 * scale, 4 + Math.random() * 14, push, 16 + Math.random() * 46, 0.8 + Math.random() * 1.3, 2 + Math.floor(Math.random() * 4), SMOKE);
        }
      }
    }
    if (this.mode === "climb" && this.engine > 0) {
      const y = below(this.visible * this.place.anchor + 25);
      const reach = this.answerWidth * 0.3;
      for (const side of [-1, 1]) this.particles.jet(side * reach, y, this.engine, 5 * scale, travelled);
      if (this.answerWidth > 190) this.particles.jet(0, y, this.engine, 5 * scale, travelled);
    }
    if (this.mode !== "launch" && Math.random() < (this.mode === "climb" ? 1 : 0.55)) {
      const tail = pilot.y + 11 * scale;
      this.particles.add(pilot.x + (Math.random() - 0.5) * 3 * scale, below(tail), (Math.random() - 0.5) * 24, -90 - Math.random() * 90, 0.26, Math.random() < 0.4 ? 2 : 1, FLAME);
    }
  }

  private draw() {
    const { screen: ctx, page, backdrop, scenery, ink } = this;
    if (!ctx || !page || !backdrop || !scenery || !ink) return;
    const scale = this.size.grain;
    const { width, height } = ctx.canvas;
    const camera = this.camera();
    const jolt = () => Math.round((Math.random() - 0.5) * 2 * this.shake);
    ctx.setTransform(1, 0, 0, 1, jolt(), jolt());

    backdrop.draw(ctx, camera, this.speed, this.time);
    const middle = this.size.height / 2;
    const view: View = {
      ctx, width, height, grain: scale, time: this.time,
      row: (at, depth = 1) => {
        // Things far away move slower, but are in the right place when they reach the middle.
        const y = this.toScreen(at);
        return depth === 1 ? y / scale : (middle + (y - middle) * depth) / scale;
      },
    };
    scenery.draw(view);

    const toX = (x: number) => (this.size.width / 2 + x) / scale;
    const toY = (at: number) => this.toScreen(at) / scale;
    if (this.halo && this.engine > 0.05) {
      const y = this.mode === "climb" ? this.visible * this.place.anchor + 30 : this.boosterFoot();
      ctx.globalAlpha = 0.24 * clamp(this.engine);
      ctx.drawImage(this.halo, Math.round(toX(0) - HALO / 2), Math.round(y / scale - HALO / 2));
      ctx.globalAlpha = 1;
    }
    if (this.booster.shown) {
      const { booster } = sprites();
      ctx.drawImage(booster, Math.round(toX(0) - booster.width / 2), Math.round(this.boosterFoot() / scale) - booster.height);
    }
    this.particles.draw(ctx, toX, toY);
    this.drawTrophy(ctx, toX(0));
    this.drawPilot(ctx, toX(this.pilot.x), this.pilot.y / scale);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (this.flash > 0 || this.veil > 0) {
      ctx.globalAlpha = this.veil || easeOut(this.flash);
      ctx.fillStyle = this.veil ? "#090a1f" : "#fff8e0";
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }

    page.ctx.clearRect(0, 0, page.width, page.height);
    const climbing = this.mode === "climb";
    if (this.words > 0.01) ink.drawFacts(page, this.words, climbing ? this.visible * this.place.anchor : null, this.ladder);
    if (this.ladder) ink.drawLadder(page, this.ladder, climbing ? 1 : 0.22, climbing, this.time);
    if (this.ruler > 0.01) ink.drawRuler(page, this.ruler, this.here);
    if (this.time < this.bubble.until) {
      ink.drawBubble(page, this.bubble.text, this.size.width / 2 + this.pilot.x, this.pilot.y - 17 * scale, clamp((this.bubble.until - this.time) * 5));
    }
  }

  private drawTrophy(ctx: CanvasRenderingContext2D, x: number) {
    if (!this.trophy) return;
    const age = this.time - this.trophy.born;
    // Grows past its size and back, in whole pixels.
    const grow = this.calm ? 1 : clamp(1 + 0.5 * Math.exp(-age * 7) * Math.cos(age * 15) - Math.exp(-age * 16), 0.05, 1.6);
    const size = Math.round(TROPHY_SIZE * grow);
    const y = (this.visible * TROPHY_ANCHOR) / this.size.grain;
    ctx.drawImage(paintTrophy(this.trophy.tier.id, this.calm ? 0.9 : this.time), Math.round(x - size / 2), Math.round(y - size / 2), size, size);
  }

  private drawPilot(ctx: CanvasRenderingContext2D, x: number, y: number) {
    const { pilot, blink } = sprites();
    const image = this.time % 3.7 < 0.13 ? blink : pilot;
    const lean = this.mode === "pad" || this.mode === "launch" ? 0 : clamp(this.pilot.vx / 420, -0.6, 0.6);
    const turn = lean + easeInOut(this.pilot.spin) * Math.PI * 2;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    // Turning in steps keeps the edges of the sprite steady.
    ctx.rotate(Math.round(turn * 10) / 10);
    ctx.drawImage(image, -Math.floor(image.width / 2), -Math.floor(image.height / 2));
    ctx.restore();
  }
}

/** There is one world, and every page is a different spot in it. */
export const world = new World();
