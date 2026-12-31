export const DAY_MS = 86_400_000;

/** Days are counted in whole UTC days since the Unix epoch. */
export const LAUNCH_DAY = Date.UTC(2026, 11, 4) / DAY_MS;
export const CURRENT_BANK_DAY = Date.UTC(2026, 11, 31) / DAY_MS;

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const weekdayDate = new Intl.DateTimeFormat("en-US", {
  weekday: "short", month: "short", day: "numeric", timeZone: "UTC",
});

export const currentDay = () => Math.floor(Date.now() / DAY_MS);

export const secondsUntilReset = () =>
  Math.max(0, Math.ceil(((currentDay() + 1) * DAY_MS - Date.now()) / 1000));

export const formatDay = (day: number) => shortDate.format(day * DAY_MS);
export const formatWeekday = (day: number) => weekdayDate.format(day * DAY_MS);
export const isoDate = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);

/** Mission numbers start at 001 on launch day. */
export const missionNumber = (day: number) => String(Math.max(0, day - LAUNCH_DAY) + 1).padStart(3, "0");

export function formatCountdown(seconds: number): string {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(part => String(part).padStart(2, "0"))
    .join(":");
}
