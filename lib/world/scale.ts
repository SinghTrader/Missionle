import { clamp } from "./pixels";

/**
 * The world is one tall column, measured in CSS pixels above the launch pad. The atmosphere, the Moon
 * and the planets fill the first stretch. Distance only starts to count at the edge of the solar system.
 */
export const SPACE = 1500;
export const ORBIT = 2500;

/** One point is ten light-years, so a perfect mission of 700 points ends 7,000 light-years away. */
export const LY_PER_POINT = 10;
export const PERFECT = 7000;
export const PIXELS_PER_LY = 1.8;

export const heightAt = (ly: number) => ORBIT + ly * PIXELS_PER_LY;
export const lyAt = (height: number) => (height - ORBIT) / PIXELS_PER_LY;

/** Size of one art pixel in CSS pixels, so the scene keeps its grain on a phone and on a big screen. */
export const grain = (width: number, height: number) =>
  clamp(Math.round(Math.max(width / 360, height / 260)), 3, 9);

/** Longer climbs take longer, but never so long that the seventh one drags. */
export const climbSeconds = (points: number) => 2.3 + points * 0.021;

/** A firm push, a fast middle and a long coast: will it still reach the next line? */
export function climbEase(t: number): number {
  const push = Math.min(1, t / 0.16);
  const coast = 1 - (1 - t) ** 2.7;
  return coast * (push * push * (3 - 2 * push) * 0.75 + 0.25);
}

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
