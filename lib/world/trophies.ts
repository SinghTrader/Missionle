import type { TierId } from "../game/tiers";
import { clamp, clouds, createCanvas, pack, type Rgb, rgb, threshold } from "./pixels";
import { planetSprite, SPRITE_TURNS } from "./planet";
import { sprites } from "./sprites";

/** Trophies are drawn on a square of this many art pixels. */
export const TROPHY_SIZE = 56;
const HALF = TROPHY_SIZE / 2;

type Painter = (ctx: CanvasRenderingContext2D, time: number) => void;

/** Colours from dark to bright. The dither pattern blends the steps in between. */
const ramp = (...colors: string[]) => colors.map(rgb);

/** Lights every pixel from a function that returns 0 for nothing up to 1 for the brightest colour. */
function glow(ctx: CanvasRenderingContext2D, colors: Rgb[], light: (x: number, y: number) => number) {
  const image = ctx.createImageData(TROPHY_SIZE, TROPHY_SIZE);
  const pixels = new Uint32Array(image.data.buffer);
  for (let y = 0; y < TROPHY_SIZE; y++) {
    for (let x = 0; x < TROPHY_SIZE; x++) {
      const value = clamp(light(x - HALF + 0.5, y - HALF + 0.5)) * colors.length;
      const step = Math.floor(value) + (value % 1 > threshold(x, y) ? 1 : 0);
      if (step > 0) pixels[y * TROPHY_SIZE + x] = pack(colors[Math.min(colors.length, step) - 1]);
    }
  }
  ctx.putImageData(image, 0, 0);
}

/** Draws a sprite around a point, turned in steps so that it keeps its hard pixels. */
function place(ctx: CanvasRenderingContext2D, image: HTMLCanvasElement, x: number, y: number, angle = 0, scale = 1) {
  ctx.save();
  ctx.translate(Math.round(HALF + x), Math.round(HALF + y));
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.drawImage(image, -Math.floor(image.width / 2), -Math.floor(image.height / 2));
  ctx.restore();
}

const junk: Painter = (ctx, time) => {
  const { wrench, can } = sprites();
  place(ctx, wrench, -5, 4 + Math.sin(time * 1.3) * 2, time * 0.5, 2.1);
  place(ctx, can, 17 + Math.sin(time) * 2, -15 + Math.cos(time * 1.1) * 2, -time * 0.7, 1.7);
};

const satellite: Painter = (ctx, time) => {
  place(ctx, sprites().satellite, 0, Math.sin(time * 1.4) * 2, Math.sin(time * 0.8) * 0.2 - 0.2, 1.6);
  if (time % 1 < 0.5) {
    ctx.fillStyle = "#fff3c4";
    ctx.fillRect(HALF - 1, HALF - 1 + Math.round(Math.sin(time * 1.4) * 2), 2, 2);
  }
};

const moon: Painter = (ctx, time) => {
  const turn = Math.floor(time * 3) % SPRITE_TURNS;
  place(ctx, planetSprite("#b9bde0", turn, 42, "moon"), 0, Math.sin(time * 1.2) * 1.4);
};

const ICE = ramp("#173b5c", "#2a7f8f", "#57cdbb", "#a8f7e4", "#ffffff");
const comet: Painter = (ctx, time) => glow(ctx, ICE, (x, y) => {
  // Turned so the tail points to the lower left.
  const along = (x - y) * 0.7071 - 11;
  const across = (x + y) * 0.7071;
  if (along > 0) return clamp(1.9 - Math.hypot(along, across) * 0.27);
  const width = 5.6 + along * -0.13;
  const tail = clamp(1 - Math.abs(across) / width) * clamp(1 + along / 40);
  const streaks = clouds(along * 0.09 + time * 2.6, across * 0.55 + 20, 3);
  return Math.max(clamp(1.9 - Math.hypot(along, across) * 0.27), tail * (0.35 + streaks * 1.25));
});

const FIRE = ramp("#3b1f6e", "#8a3fb0", "#e8688f", "#ffb36b", "#fff3c4");
const blackhole: Painter = (ctx, time) => {
  glow(ctx, FIRE, (x, raw) => bend(x, raw, time));
  // Nothing behind the hole may shine through it.
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#04030a";
  for (let y = -11; y <= 11; y++) {
    const half = Math.round(Math.sqrt(121 - y * y));
    ctx.fillRect(HALF - half, HALF + y, half * 2, 1);
  }
  ctx.globalCompositeOperation = "source-over";
};

/** Light around a black hole: a flat disk of hot gas, with its far side bent up into a ring. */
function bend(x: number, raw: number, time: number): number {
  const y = raw + x * 0.12;
  const distance = Math.hypot(x, y);
  const swirl = (radius: number, angle: number) =>
    0.62 + 0.38 * Math.sin(angle * 3 + radius * 0.8 - time * 4) * Math.sin(angle * 2 - time * 2.3);
  const ring = Math.exp(-(((distance - 12.4) / 2.1) ** 2)) * swirl(distance, Math.atan2(y, x)) * (y < 2 ? 1.1 : 0.75);
  const flat = Math.hypot(x, y * 5.2);
  const front = flat > 11 && flat < 28 && y > -1.6
    ? (1 - (flat - 11) / 17) * swirl(flat * 0.5, Math.atan2(y * 5.2, x)) * 1.5
    : 0;
  return distance < 10 && front < 0.18 ? 0 : Math.max(ring, front);
}

const STAR = ramp("#5a2a8a", "#d0508f", "#ff9f6b", "#ffe08a", "#ffffff");
const supernova: Painter = (ctx, time) => glow(ctx, STAR, (x, y) => {
  const distance = Math.hypot(x, y);
  const angle = Math.atan2(y, x);
  const pulse = 1 + 0.12 * Math.sin(time * 6);
  // The four long rays of the Missionle star, with a shell of gas racing away from it.
  const arm = (reach: number, a: number, b: number) => clamp(1.25 - Math.abs(a) / reach) * clamp(1.5 - Math.abs(b) * 0.5);
  const star = Math.max(arm(25 * pulse, x, y), arm(25 * pulse, y, x), clamp(1.7 - distance * 0.15 * pulse));
  const shell = 12 + ((time * 11) % 17);
  const ragged = clouds(angle * 2.2 + 30, time * 0.4, 3) * 5;
  const ring = Math.exp(-(((distance - shell - ragged) / 2.4) ** 2)) * (1 - ((time * 11) % 17) / 18) * 0.85;
  return Math.max(star, ring);
});

const PAINTERS: Record<TierId, Painter> = { junk, satellite, moon, comet, blackhole, supernova };

let shared: ReturnType<typeof createCanvas> | undefined;

/** Paints one frame of a trophy. The canvas is reused, so copy it before painting the next one. */
export function paintTrophy(tier: TierId, time: number): HTMLCanvasElement {
  shared ??= createCanvas(TROPHY_SIZE, TROPHY_SIZE);
  shared.ctx.clearRect(0, 0, TROPHY_SIZE, TROPHY_SIZE);
  PAINTERS[tier](shared.ctx, time);
  return shared.canvas;
}

/** A still of a trophy for lists and the share card. */
export function trophyStill(tier: TierId): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(TROPHY_SIZE, TROPHY_SIZE);
  ctx.drawImage(paintTrophy(tier, 0.9), 0, 0);
  return canvas;
}
