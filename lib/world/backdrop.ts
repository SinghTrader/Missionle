import { between, clamp, clouds, type ColorStop, createCanvas, mix, mod, noise, pack, type Rgb, rgb, smoothstep, threshold } from "./pixels";
import { lyAt, SPACE } from "./scale";
import { seededRandom } from "../hash";

const CHUNK = 64;
const KEPT_CHUNKS = 24;

/** Paints rows of the world. Row numbers count upwards from the launch pad, in art pixels. */
type RowPainter = (pixels: Uint32Array, width: number, row: number, offset: number) => void;

/** An endless vertical picture, painted in pieces when they come into view. */
class Strip {
  private chunks = new Map<number, HTMLCanvasElement>();

  constructor(private width: number, private paint: RowPainter) {}

  draw(ctx: CanvasRenderingContext2D, top: number, height: number) {
    for (let index = Math.floor((top - height) / CHUNK); index <= Math.floor(top / CHUNK); index++) {
      ctx.drawImage(this.chunk(index), 0, top - index * CHUNK - CHUNK + 1);
    }
  }

  private chunk(index: number): HTMLCanvasElement {
    const ready = this.chunks.get(index);
    if (ready) return ready;
    const { canvas, ctx } = createCanvas(this.width, CHUNK);
    const image = ctx.createImageData(this.width, CHUNK);
    const pixels = new Uint32Array(image.data.buffer);
    for (let line = 0; line < CHUNK; line++) {
      this.paint(pixels, this.width, index * CHUNK + CHUNK - 1 - line, line * this.width);
    }
    ctx.putImageData(image, 0, 0);
    this.chunks.set(index, canvas);
    if (this.chunks.size > KEPT_CHUNKS) {
      // Maps keep insertion order, so this drops the piece that was painted longest ago.
      const [oldest] = this.chunks.keys();
      this.chunks.delete(oldest);
    }
    return canvas;
  }
}

const VOID = rgb("#090a1f");

/** The sky over the launch pad, just before sunrise. */
const SKY: ColorStop<Rgb>[] = [
  { at: -40, value: rgb("#ffc98a") },
  { at: 40, value: rgb("#ff9d7c") },
  { at: 110, value: rgb("#e36a92") },
  { at: 200, value: rgb("#9a4fa6") },
  { at: 320, value: rgb("#563a94") },
  { at: 500, value: rgb("#2d2670") },
  { at: 820, value: rgb("#16174a") },
  { at: SPACE, value: VOID },
];

interface Zone {
  /** The colour of empty space, of thin gas and of bright gas. */
  space: Rgb;
  gas: Rgb;
  glow: Rgb;
  density: number;
}

const zone = (space: string, gas: string, glow: string, density: number): Zone =>
  ({ space: rgb(space), gas: rgb(gas), glow: rgb(glow), density });

/** What space looks like at each distance, in light-years. */
const ZONES: ColorStop<Zone>[] = [
  { at: -250, value: zone("#090a1f", "#141a45", "#25306e", 0) },
  { at: 120, value: zone("#090a1f", "#151b4b", "#2a3a80", 0.55) },
  { at: 800, value: zone("#0a0a20", "#22205c", "#463a94", 0.6) },
  { at: 1300, value: zone("#120a26", "#5c2160", "#e0699a", 1) },
  { at: 1900, value: zone("#0c0a24", "#2b2468", "#5a4fc0", 0.6) },
  { at: 2900, value: zone("#06070f", "#0c1526", "#16283f", 0.35) },
  { at: 3700, value: zone("#080a1a", "#16284a", "#2c5c7c", 0.55) },
  { at: 4400, value: zone("#140c1e", "#57304a", "#f0a06a", 0.95) },
  { at: 5100, value: zone("#07121f", "#12475c", "#62d8d0", 0.9) },
  { at: 5900, value: zone("#100b26", "#3e2a7a", "#a884f0", 0.85) },
  { at: 6900, value: zone("#0a1a26", "#1c5f68", "#ffd58a", 1) },
];

const mixZone = (from: Zone, to: Zone, amount: number): Zone => ({
  space: mix(from.space, to.space, amount),
  gas: mix(from.gas, to.gas, amount),
  glow: mix(from.glow, to.glow, amount),
  density: from.density + (to.density - from.density) * amount,
});

/** Nebulae slide by at half speed, which makes them feel enormous. */
const GAS_DEPTH = 0.5;

const STAR_TILE = 512;
const STAR_LAYERS = [
  { depth: 0.22, count: 190, bright: 0.45 },
  { depth: 0.4, count: 90, bright: 0.75 },
  { depth: 0.75, count: 34, bright: 1 },
];
const STAR_COLORS = ["#f0effb", "#c5b5ff", "#84ecd1", "#ffcd8b", "#a9c7ff"];

interface Star { x: number; y: number; color: string; phase: number; big: boolean }

export class Backdrop {
  private sky: Strip;
  private gas: Strip;
  private stars: Star[][];

  constructor(private width: number, private height: number, private grain: number) {
    this.sky = new Strip(width, this.paintSky);
    this.gas = new Strip(width, this.paintGas);
    const random = seededRandom(71);
    const crowd = width / 320;
    this.stars = STAR_LAYERS.map(layer => Array.from({ length: Math.round(layer.count * crowd) }, () => ({
      x: Math.floor(random() * width),
      y: Math.floor(random() * STAR_TILE),
      color: STAR_COLORS[random() < 0.55 ? 0 : Math.floor(random() * STAR_COLORS.length)],
      phase: random() * 6.28,
      big: random() < 0.22,
    })));
  }

  private paintSky: RowPainter = (pixels, width, row, offset) => {
    const [from, to, amount] = between(SKY, row * this.grain);
    // Two shades per step, blended by the dither pattern.
    const steps = amount * 5;
    const dark = pack(mix(from, to, Math.floor(steps) / 5));
    const light = pack(mix(from, to, Math.min(1, (Math.floor(steps) + 1) / 5)));
    for (let x = 0; x < width; x++) pixels[offset + x] = steps % 1 > threshold(x, row) ? light : dark;
  };

  private paintGas: RowPainter = (pixels, width, row, offset) => {
    const ly = lyAt((row * this.grain) / GAS_DEPTH);
    const { space, gas, glow, density } = mixZone(...between(ZONES, ly));
    const shades = [space, mix(space, gas, 0.5), gas, mix(gas, glow, 0.34), mix(gas, glow, 0.68), glow].map(color => pack(color));
    const size = 0.0042 * this.grain;

    for (let x = 0; x < width; x++) {
      const px = x * size;
      const py = row * size;
      const bend = noise(px * 0.9 + 40, py * 0.9) * 2.1;
      const cloud = clouds(px + bend, py * 1.25 + bend * 0.6, 5);
      const hole = clouds(px * 1.9 + 90, py * 1.9 - bend, 3);
      const light = clamp((cloud - 0.44) * 3.4 - Math.max(0, hole - 0.56) * 2.6) * density;
      const level = light * 5.2;
      const step = Math.floor(level) + (level % 1 > threshold(x, row) ? 1 : 0);
      pixels[offset + x] = shades[Math.min(5, step)];
    }
  };

  draw(ctx: CanvasRenderingContext2D, camera: number, speed: number, time: number) {
    const { width, height, grain } = this;
    const half = height / 2;
    const bottom = camera / grain - half;

    if (camera > SPACE - half * grain) this.gas.draw(ctx, Math.round((camera * GAS_DEPTH) / grain + half), height);
    if (bottom * grain < SPACE) {
      const top = Math.round(camera / grain + half);
      const edge = Math.ceil(SPACE / grain);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, Math.max(0, top - edge), width, height);
      ctx.clip();
      this.sky.draw(ctx, top, height);
      ctx.restore();
    }

    const crowded = smoothstep(3600, 4600, lyAt(camera));
    this.stars.forEach((stars, layer) => {
      const { depth, bright } = STAR_LAYERS[layer];
      const top = (camera * depth) / grain;
      const streak = Math.min(26, Math.floor(Math.abs(speed * depth) / grain / 55));
      for (const star of stars) {
        const y = Math.floor(mod(top - star.y, STAR_TILE));
        if (y >= height) continue;
        // Stars fade out towards the bright horizon.
        const altitude = camera + (half - y) * grain;
        const night = smoothstep(210, 900, altitude);
        if (night <= 0) continue;
        const twinkle = 0.72 + 0.28 * Math.sin(time * 1.7 + star.phase);
        ctx.globalAlpha = night * bright * (streak ? 0.8 : twinkle) * (0.8 + crowded * 0.2);
        ctx.fillStyle = star.color;
        ctx.fillRect(star.x, y, 1, 1 + streak);
        if (star.big && layer === 2 && !streak) {
          ctx.globalAlpha *= 0.45;
          ctx.fillRect(star.x - 1, y, 3, 1);
          ctx.fillRect(star.x, y - 1, 1, 3);
        }
      }
    });
    ctx.globalAlpha = 1;
  }
}
