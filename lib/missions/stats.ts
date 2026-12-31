export interface Stats {
  completed: number;
  best: number;
  currentStreak: number;
  longestStreak: number;
}

/** Summarises finished daily missions, given as day and distance in day order. */
export function summarise(flights: ReadonlyMap<number, number>, today: number): Stats {
  let best = 0;
  let streak = 0;
  let longestStreak = 0;
  let previous = -Infinity;

  for (const [day, distance] of flights) {
    streak = day === previous + 1 ? streak + 1 : 1;
    longestStreak = Math.max(longestStreak, streak);
    best = Math.max(best, distance);
    previous = day;
  }

  // Today's mission may still be open, so a streak that ran until yesterday is alive.
  return { completed: flights.size, best, longestStreak, currentStreak: previous >= today - 1 ? streak : 0 };
}
