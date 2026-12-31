import type { ReactNode } from "react";
import { formatDistance } from "@/lib/missions/engine";

interface FlightHudProps {
  title: string;
  rounds: number;
  step: number;
  distance: number;
  children?: ReactNode;
}

export function FlightHud({ title, rounds, step, distance, children }: FlightHudProps) {
  return (
    <div className="hud">
      <div className="hud__mission">
        <strong>{title}</strong>
        {children}
      </div>
      <ol className="hud__rounds" aria-label="Round progress">
        {Array.from({ length: rounds }, (_, index) => {
          const done = index < step;
          return (
            <li
              key={index}
              className={done ? "hud__round hud__round--done" : "hud__round"}
              aria-label={`Round ${index + 1}${done ? " completed" : ""}`}
              aria-current={index === step ? "step" : undefined}
            >
              {done ? "✓" : index + 1}
            </li>
          );
        })}
      </ol>
      <div className="hud__distance">
        <span>Distance from Home Base</span>
        <strong>{formatDistance(distance)}</strong>
      </div>
    </div>
  );
}
