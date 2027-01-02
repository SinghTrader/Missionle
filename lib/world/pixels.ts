export type Rgb = readonly [red: number, green: number, blue: number];

/** Ordered dithering. Every gradient in the game goes through it, which gives the pixel-art look. */
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** The dither threshold for a pixel, from 0 up to but not including 1. */
export const threshold = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)] / 16;

export const rgb = (hex: string): Rgb =>
  [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16)) as unknown as Rgb;

export const mix = (from: Rgb, to: Rgb, amount: number): Rgb =>
  [0, 1, 2].map(index => Math.round(from[index] + (to[index] - from[index]) * amount)) as unknown as Rgb;

/** One pixel for a Uint32Array over image data, which every browser stores as little-endian RGBA. */
export const pack = ([red, green, blue]: Rgb, alpha = 255) =>
  ((alpha << 24) | (blue << 16) | (green << 8) | red) >>> 0;

export const clamp = (value: number, low = 0, high = 1) => Math.max(low, Math.min(high, value));
export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
export const mod = (value: number, size: number) => ((value % size) + size) % size;

export function smoothstep(from: number, to: number, value: number): number {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export interface ColorStop<T> { at: number; value: T }

/** The two stops around a position and how far it is between them. */
export function between<T>(stops: ColorStop<T>[], at: number): [from: T, to: T, amount: number] {
  const next = stops.findIndex(stop => stop.at > at);
  if (next === 0) return [stops[0].value, stops[0].value, 0];
  if (next === -1) return [stops[stops.length - 1].value, stops[stops.length - 1].value, 0];
  const from = stops[next - 1];
  return [from.value, stops[next].value, (at - from.at) / (stops[next].at - from.at)];
}

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser has no canvas.");
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

/** Builds a picture one pixel at a time. Return null to leave a pixel see-through. */
export function plot(width: number, height: number, color: (x: number, y: number) => Rgb | null): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(width, height);
  const image = ctx.createImageData(canvas.width, canvas.height);
  const pixels = new Uint32Array(image.data.buffer);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const value = color(x, y);
      if (value) pixels[y * canvas.width + x] = pack(value);
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** Turns rows of letters into a sprite. Each letter is a colour, and a dot is see-through. */
export function sprite(rows: string[], colors: Record<string, string>): HTMLCanvasElement {
  const palette = Object.fromEntries(Object.entries(colors).map(([letter, hex]) => [letter, rgb(hex)]));
  return plot(Math.max(...rows.map(row => row.length)), rows.length, (x, y) => palette[rows[y][x]] ?? null);
}

/* Smooth random terrain, used for nebulae, clouds and hills. */

const LATTICE = (() => {
  const values = new Float32Array(65536);
  let state = 20261204;
  for (let index = 0; index < values.length; index++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    values[index] = (state >>> 8) / 16777216;
  }
  return values;
})();

const lattice = (x: number, y: number) => LATTICE[((y & 255) << 8) | (x & 255)];

/** Value noise from 0 to 1. */
export function noise(x: number, y: number): number {
  const column = Math.floor(x);
  const row = Math.floor(y);
  const u = (x - column) ** 2 * (3 - 2 * (x - column));
  const v = (y - row) ** 2 * (3 - 2 * (y - row));
  return lerp(
    lerp(lattice(column, row), lattice(column + 1, row), u),
    lerp(lattice(column, row + 1), lattice(column + 1, row + 1), u),
    v,
  );
}

/** Layered noise from 0 to 1. More octaves add finer detail. */
export function clouds(x: number, y: number, octaves: number): number {
  let sum = 0;
  let weight = 0.5;
  for (let octave = 0; octave < octaves; octave++) {
    sum += noise(x, y) * weight;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 9.7;
    weight /= 2;
  }
  return sum / (1 - weight * 2);
}
