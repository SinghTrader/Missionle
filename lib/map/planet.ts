import { hash } from "../hash";

type Rgb = [red: number, green: number, blue: number];

const NIGHT: Rgb = [20, 17, 52];
const WHITE: Rgb = [255, 255, 255];
const TILT = -0.38;
const LIGHT = { x: -0.5, y: -0.55, z: 0.67 };

/** Ordered dithering, which gives the planets their pixel-art shading. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const mix = (from: Rgb, to: Rgb, amount: number) =>
  from.map((channel, index) => Math.round(channel + (to[index] - channel) * amount)) as Rgb;

/** Six shades of one colour, from the night side to the brightest spot. */
function shadesOf(color: string): Rgb[] {
  const base = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16)) as Rgb;
  return [
    mix(NIGHT, base, 0.1), mix(NIGHT, base, 0.3), mix(NIGHT, base, 0.55),
    mix(NIGHT, base, 0.8), base, mix(base, WHITE, 0.5),
  ];
}

/** Height of the surface. Whole multiples of the longitude keep it seamless after a full turn. */
function terrain(gas: boolean, latitude: number, longitude: number): number {
  if (gas) return 0.85 * Math.sin(latitude * 9 + 0.8 * Math.sin(2 * longitude + latitude * 3));
  const height = Math.sin(3 * longitude + latitude * 4) + Math.sin(2 * longitude - latitude * 5 + 1) +
    0.6 * Math.sin(5 * longitude + latitude * 8);
  return height > 0.5 ? 1 : height < -0.7 ? -0.8 : 0;
}

/** Fills a square canvas with a planet. `turn` is how far it has rotated, from 0 to 1. */
export function paintGlobe(ctx: CanvasRenderingContext2D, color: string, turn: number) {
  const size = ctx.canvas.width;
  const image = ctx.createImageData(size, size);
  const shades = shadesOf(color);
  const gas = (hash(color) >>> 4) % 2 === 0;
  const radius = size / 2;

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const x = (col + 0.5 - radius) / radius;
      const y = (row + 0.5 - radius) / radius;
      const edge = x * x + y * y;
      if (edge > 1) continue;

      const z = Math.sqrt(1 - edge);
      const across = x * Math.cos(TILT) + y * Math.sin(TILT);
      const down = y * Math.cos(TILT) - x * Math.sin(TILT);
      const height = terrain(gas, Math.asin(down), Math.atan2(across, z) + turn * 2 * Math.PI);
      const light = 0.2 + 0.72 * (x * LIGHT.x + y * LIGHT.y + z * LIGHT.z) + 0.11 * height;
      const dither = BAYER[(row % 4) * 4 + (col % 4)] / 16 - 0.5;
      const shade = shades[Math.max(0, Math.min(5, Math.round(light * 5.4 + dither * 0.9)))];
      image.data.set([...shade, 255], (row * size + col) * 4);
    }
  }
  ctx.putImageData(image, 0, 0);
}

export const SPRITE_TURNS = 32;
const sprites = new Map<string, HTMLCanvasElement>();

/** A planet for the map, kept per colour, position and detail. */
export function planetSprite(color: string, turn: number, detail = 32): HTMLCanvasElement {
  const key = `${color}:${turn}:${detail}`;
  const cached = sprites.get(key);
  if (cached) return cached;

  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = detail;
  const ctx = sprite.getContext("2d");
  if (ctx) paintGlobe(ctx, color, turn / SPRITE_TURNS);
  sprites.set(key, sprite);
  return sprite;
}
