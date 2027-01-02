"use client";

import { useStats } from "@/lib/browser/logbook";
import { usePlay } from "../shell";

export function Unlimited() {
  const { play } = usePlay();
  const best = useStats()?.bests.get("unlimited");
  return (
    <div className="unlimited">
      <button className="launch launch--big" type="button" onClick={() => play({ mode: "unlimited", seed: String(Date.now()) })}>
        Begin launch
      </button>
      <p className="sheet__lead">{best ? `Your best unlimited flight: ${best} points` : "No flights yet. The first one is always a record."}</p>
    </div>
  );
}
