"use client";

import { useRef, useState, type ReactNode } from "react";
import { useToday } from "@/lib/browser/clock";
import { finishedFlights, isStorageAvailable } from "@/lib/browser/storage";
import { formatDay } from "@/lib/missions/calendar";
import { formatDistance } from "@/lib/missions/engine";
import { summarise } from "@/lib/missions/stats";

export function StatsButton({ className, children }: { className: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        {children}
      </button>
      <dialog ref={dialog} className="stats" aria-labelledby="stats-title" onClose={() => setOpen(false)}>
        <div className="stats__top">
          <h2 id="stats-title">My stats</h2>
          <form method="dialog"><button className="outline" autoFocus>Close</button></form>
        </div>
        {open && <StatsBody />}
      </dialog>
    </>
  );
}

function StatsBody() {
  const today = useToday();
  if (today === null) return null;

  const flights = finishedFlights(today);
  const { completed, best, currentStreak, longestStreak } = summarise(flights, today);
  const numbers: [label: string, value: string | number][] = [
    ["Missions completed", completed],
    ["Best distance", completed ? formatDistance(best) : "—"],
    ["Current streak", currentStreak],
    ["Longest streak", longestStreak],
  ];

  return (
    <>
      <dl className="stats__grid">
        {numbers.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <h3>Last seven days</h3>
      <ul className="stats__history">
        {Array.from({ length: 7 }, (_, index) => {
          const day = today - index;
          const distance = flights.get(day);
          return (
            <li key={day}>
              <span>{formatDay(day)}</span>
              <strong>{distance === undefined ? "—" : formatDistance(distance)}</strong>
            </li>
          );
        })}
      </ul>
      <p className="muted">
        {isStorageAvailable()
          ? "Your flight history is stored in this browser."
          : "Browser storage is unavailable or full. New progress may be lost when you reload."}
      </p>
    </>
  );
}
