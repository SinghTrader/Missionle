"use client";

import { useEffect, useMemo, useReducer, useRef } from "react";
import { readTrail, saveJump, watchLogbooks } from "@/lib/browser/storage";
import { hintFor, judge } from "@/lib/missions/answers";
import { formatDistance, isLongestJump, routeFrom, unchartedStops } from "@/lib/missions/engine";
import type { Mission } from "@/lib/missions/mission";
import type { Answer } from "@/lib/missions/types";

interface FlightState {
  /** Answers the ship has already reached. */
  trail: Answer[];
  /** The trail including the jump that is under way. */
  launching: Answer[] | null;
  saving: boolean;
  draft: string;
  invalid: boolean;
  /** Counts wrong answers, so each one can shake the field again. */
  misses: number;
  feedback: string;
  /** Shown in front of the arrival message when a typo was corrected. */
  note: string;
  suggestion: Answer | null;
  /** Index of the selected stop on the map. */
  focus: number;
  /** A new object asks the page to move focus to the current question or report. */
  headingFocus: { scroll: boolean };
}

type FlightAction =
  | { type: "type"; draft: string }
  | { type: "miss" }
  | { type: "suggest"; answer: Answer }
  | { type: "hint"; text: string }
  | { type: "save" }
  | { type: "launch"; trail: Answer[]; corrected: boolean }
  | { type: "arrive"; rounds: number }
  | { type: "sync"; trail: Answer[]; conflict: boolean }
  | { type: "focus"; index: number };

function start(trail: Answer[]): FlightState {
  return {
    trail, launching: null, saving: false, draft: "", invalid: false, misses: 0, feedback: "", note: "",
    suggestion: null, focus: trail.length, headingFocus: { scroll: false },
  };
}

function reduce(state: FlightState, action: FlightAction): FlightState {
  switch (action.type) {
    case "type":
      return {
        ...state,
        draft: action.draft,
        invalid: false,
        suggestion: null,
        feedback: state.invalid ? "" : state.feedback,
      };
    case "miss":
      return {
        ...state, invalid: true, misses: state.misses + 1, suggestion: null,
        feedback: "That answer does not match this question. Try another spelling or answer.",
      };
    case "suggest":
      return { ...state, invalid: true, suggestion: action.answer, feedback: `Did you mean “${action.answer.label}”?` };
    case "hint":
      return { ...state, suggestion: null, feedback: action.text };
    case "save":
      return { ...state, saving: true, invalid: false, suggestion: null };
    case "launch": {
      const { label } = action.trail[action.trail.length - 1];
      const note = action.corrected ? `Accepted as “${label}”. ` : "";
      return {
        ...state, saving: false, launching: action.trail, note,
        draft: action.corrected ? label : state.draft,
        feedback: `${note}Launching toward ${label}…`,
      };
    }
    case "arrive": {
      if (!state.launching) return state;
      const stop = routeFrom(state.launching)[state.launching.length];
      return {
        ...start(state.launching),
        feedback: `${state.note}Reached ${stop.label} after a ${formatDistance(stop.jump)} jump.`,
        headingFocus: { scroll: state.launching.length === action.rounds },
      };
    }
    case "sync":
      return {
        ...start(action.trail),
        feedback: action.conflict ? "This mission progress was updated in another tab." : state.feedback,
        headingFocus: action.conflict ? { scroll: false } : state.headingFocus,
      };
    case "focus":
      return { ...state, focus: action.index };
  }
}

const sameTrail = (a: Answer[], b: Answer[]) =>
  a.length === b.length && a.every((answer, index) => answer.id === b[index].id);

/** Runs one mission from the first question to the report. Remount it to start another. */
export function useFlight(mission: Mission) {
  const { rounds } = mission;
  const [state, dispatch] = useReducer(reduce, mission, () =>
    start(mission.kind === "practice" ? [] : readTrail(mission.kind, mission.day, mission.rounds)));
  const { trail, launching, saving } = state;
  const busy = saving || launching !== null;

  const path = useMemo(() => routeFrom(trail), [trail]);
  const target = useMemo(() => (launching ? routeFrom(launching)[launching.length] : null), [launching]);
  const uncharted = useMemo(
    () => unchartedStops(target ?? path[path.length - 1], rounds[(launching ?? trail).length]),
    [launching, path, rounds, target, trail],
  );

  // Follow progress made in another tab, unless a jump is under way here.
  const latest = useRef({ trail, busy });
  useEffect(() => { latest.current = { trail, busy }; }, [trail, busy]);
  useEffect(() => {
    if (mission.kind === "practice") return;
    const { kind, day } = mission;
    return watchLogbooks(kind === "archive" ? ["daily", "archive"] : ["daily"], () => {
      if (latest.current.busy) return;
      const saved = readTrail(kind, day, mission.rounds);
      if (!sameTrail(saved, latest.current.trail)) dispatch({ type: "sync", trail: saved, conflict: false });
    });
  }, [mission]);

  async function launch(answer: Answer, corrected = false) {
    dispatch({ type: "save" });
    const expected = [...trail, answer];
    const saved = mission.kind === "practice"
      ? expected
      : await saveJump(mission.kind, mission.day, rounds, trail.length, answer);

    // The mission expired while saving. The page is about to swap in the next one.
    if (!saved) return;
    if (sameTrail(saved, expected)) dispatch({ type: "launch", trail: saved, corrected });
    else dispatch({ type: "sync", trail: saved, conflict: true });
  }

  function submit() {
    if (busy || trail.length >= rounds.length) return;
    const verdict = judge(state.draft, rounds[trail.length], mission.kind === "practice");
    if (verdict.kind === "match") void launch(verdict.answer, verdict.corrected);
    else if (verdict.kind === "suggestion") dispatch({ type: "suggest", answer: verdict.answer });
    else dispatch({ type: "miss" });
  }

  return {
    ...state,
    busy,
    path,
    target,
    /** True while the jump under way is the longest one this question allows. */
    longest: launching !== null && isLongestJump(rounds[trail.length], launching[trail.length]),
    uncharted,
    round: rounds.at(trail.length),
    done: trail.length === rounds.length,
    submit,
    type: (draft: string) => dispatch({ type: "type", draft }),
    acceptSuggestion: () => { if (state.suggestion && !busy) void launch(state.suggestion); },
    askHint: () => { if (!busy) dispatch({ type: "hint", text: hintFor(rounds[trail.length]) }); },
    arrive: () => dispatch({ type: "arrive", rounds: rounds.length }),
    select: (index: number) => dispatch({ type: "focus", index }),
  };
}

export type FlightController = ReturnType<typeof useFlight>;
