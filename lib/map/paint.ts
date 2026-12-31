import { hash, seededRandom } from "../hash";
import { curvePoint, type Point } from "./geometry";

type Ctx = CanvasRenderingContext2D;

export const STOP_COLORS = ["#80eed2", "#f7bd83", "#bc9af9", "#75d4ec", "#f396bb", "#a9e780"];

export function paintCourse(ctx: Ctx, from: Point, to: Point, progress = 1) {
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  const steps = Math.max(1, Math.ceil(progress * 28));
  for (let step = 1; step <= steps; step++) {
    const point = curvePoint(from, to, (progress * step) / steps);
    ctx.lineTo(point.x, point.y);
  }
  ctx.stroke();
}

const planetSprites = new Map<string, HTMLCanvasElement>();

function planetSprite(color: string): HTMLCanvasElement | null {
  const cached = planetSprites.get(color);
  if (cached) return cached;

  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 30;
  const ctx = sprite.getContext("2d");
  if (!ctx) return null;
  const rgb = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16));

  for (let row = 0; row < 30; row++) {
    for (let col = 0; col < 30; col++) {
      const dx = (col - 14.5) / 14.5;
      const dy = (row - 14.5) / 14.5;
      if (dx * dx + dy * dy > 1) continue;
      const light = 0.78 - dx * 0.32 - dy * 0.29 +
        Math.sin(row * 0.67 + col * 0.12) * 0.14 + ((row + col) % 2) * 0.035;
      const shade = Math.round(Math.max(0.23, Math.min(1.17, light)) * 8) / 8;
      ctx.fillStyle = `rgb(${rgb.map(channel => Math.min(255, Math.round(channel * shade))).join(",")})`;
      ctx.fillRect(col, row, 1, 1);
    }
  }

  planetSprites.set(color, sprite);
  return sprite;
}

export function paintPlanet(ctx: Ctx, { x, y }: Point, radius: number, color: string, ring = false) {
  const sprite = planetSprite(color);
  if (!sprite) return;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const size = Math.round(radius * 2);
  ctx.drawImage(sprite, Math.round(x - radius), Math.round(y - radius), size, size);
  if (ring) {
    ctx.strokeStyle = `${color}b0`;
    ctx.lineWidth = Math.max(1, radius * 0.08);
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 1.44, radius * 0.39, -0.36, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

const SCOUT = [
  ".............A....",
  "............AAA...",
  "..........BBBAAB..",
  "....B....BBCCAA.B.",
  "...BB..BBCDDDBBBB.",
  "..BBBBBCDDDDDBB...",
  "BBBBCDDDDABBB.....",
  "BBBBBBAAABB.......",
  "..B..BBB.H........",
  ".....H.H..........",
  "....H.............",
];
const SCOUT_COLORS: Record<string, string> = {
  A: "#e5f7f5", B: "#887fce", C: "#73ddc6", D: "#354573", H: "#ffb575",
};

/** The player's ship. */
export function paintScout(ctx: Ctx, left: number, top: number) {
  SCOUT.forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (pixel === ".") return;
      ctx.fillStyle = SCOUT_COLORS[pixel];
      ctx.fillRect(left + x * 2, top + y * 2, 2, 2);
    });
  });
}

function paintGalaxy(ctx: Ctx, x: number, y: number, radius: number, tilt: number, random: () => number) {
  const colors = ["#433473", "#6f4894", "#a46dac", "#ebb3bc", "#ffe4c5"];
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 390; i++) {
    const distance = Math.pow(random(), 1.5);
    const angle = distance * 8 + Math.floor(random() * 2) * Math.PI + random() * 0.95;
    const localX = Math.cos(angle) * radius * distance;
    const localY = Math.sin(angle) * radius * distance * 0.38;
    ctx.fillStyle = colors[Math.min(4, Math.floor((1 - distance) * 4 + random() * 0.9))];
    ctx.globalAlpha = 0.32 + (1 - distance) * 0.54;
    ctx.fillRect(
      Math.round(localX * Math.cos(tilt) - localY * Math.sin(tilt)),
      Math.round(localX * Math.sin(tilt) + localY * Math.cos(tilt)),
      1, 1,
    );
  }
  ctx.restore();
}

/** `calm` is a plain star field for the daily deck. `deep` adds nebulae, galaxies and planets. */
export type Backdrop = "calm" | "deep";

export function paintBackdrop(ctx: Ctx, seed: string, backdrop: Backdrop) {
  const { width, height } = ctx.canvas;
  const random = seededRandom(hash(`${seed}:sky`));
  ctx.fillStyle = "#0e1028";
  ctx.fillRect(0, 0, width, height);

  if (backdrop === "calm") {
    const count = Math.min(115, Math.round((width * height) / 350));
    for (let i = 0; i < count; i++) {
      const x = Math.floor(random() * width);
      const y = Math.floor(random() * height);
      ctx.fillStyle = i % 9 === 0 ? "#a3a6c2" : "#505571";
      ctx.fillRect(x, y, 1, 1);
    }
    return;
  }

  const hazes: [x: number, y: number, radius: number, rgb: string][] = [
    [0.2, 0.28, 72, "112,51,178"], [0.75, 0.48, 73, "93,54,151"], [0.49, 0.81, 57, "23,104,121"],
  ];
  for (const [x, y, radius, rgb] of hazes) {
    const area = (radius * width) / 440;
    const gradient = ctx.createRadialGradient(x * width, y * height, 0, x * width, y * height, area);
    gradient.addColorStop(0, `rgba(${rgb},.64)`);
    gradient.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  const stars = ["#5d568f", "#685d9d", "#8d7bb5", "#c5aee9", "#d8efe8"];
  for (let i = 0; i < 580; i++) {
    const x = Math.floor(random() * width);
    const y = Math.floor(random() * height);
    ctx.fillStyle = stars[Math.floor(random() * stars.length)];
    ctx.fillRect(x, y, 1, 1);
    if (i % 43 === 0) {
      ctx.fillRect(x, y - 2, 1, 5);
      ctx.fillRect(x - 2, y, 5, 1);
    }
  }

  paintGalaxy(ctx, width * 0.17, height * 0.27, width * 0.1, -0.58, random);
  paintGalaxy(ctx, width * 0.68, height * 0.72, width * 0.066, -0.45, random);
  paintPlanet(ctx, { x: width * 0.86, y: height * 0.34 }, Math.max(9, width * 0.027), "#799de2", true);
  paintPlanet(ctx, { x: width * 0.98, y: height * 1.17 }, Math.max(42, width * 0.16), "#bc87e6", true);
}
