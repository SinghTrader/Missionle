"use client";

import { useStats } from "@/lib/browser/logbook";
import { THEMES } from "@/lib/game/types";
import { usePlay } from "../shell";
import { Planet } from "../ui/art";

export function Themes() {
  const { play } = usePlay();
  const stats = useStats();
  return (
    <ul className="planets">
      {THEMES.map(({ id, name, about, color, planet }) => {
        const best = stats?.bests.get(id);
        return (
          <li key={id}>
            <button
              type="button"
              style={{ "--glow": color } as React.CSSProperties}
              onClick={() => play({ mode: "theme", theme: id, seed: String(Date.now()) })}
            >
              <Planet color={color} kind={planet} />
              <b>{name}</b>
              <span>{about}</span>
              <em>{best ? `best ${best}` : "not flown yet"}</em>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
