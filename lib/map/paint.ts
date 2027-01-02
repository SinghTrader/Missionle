import { hash, seededRandom } from "../hash";
import type { Point } from "./geometry";
import { planetSprite } from "./planet";

type Ctx = CanvasRenderingContext2D;

export const STOP_COLORS = ["#80eed2", "#f7bd83", "#bc9af9", "#75d4ec", "#f396bb", "#a9e780"];

/** A route through screen space, from 0 at the start to 1 at the destination. */
export type Course = (t: number) => Point;

export function paintCourse(ctx: Ctx, course: Course, progress = 1) {
  ctx.beginPath();
  const start = course(0);
  ctx.moveTo(start.x, start.y);
  const steps = Math.max(1, Math.ceil(progress * 40));
  for (let step = 1; step <= steps; step++) {
    const point = course((progress * step) / steps);
    ctx.lineTo(point.x, point.y);
  }
  ctx.stroke();
}

/** `turn` picks one of the `SPRITE_TURNS` positions of a spinning planet. */
export function paintPlanet(ctx: Ctx, { x, y }: Point, radius: number, color: string, ring = false, turn = 0) {
  const paintRing = (from: number) => {
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 1.5, radius * 0.42, -0.36, from, from + Math.PI);
    ctx.stroke();
  };

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.setLineDash([]);
  ctx.strokeStyle = `${color}c8`;
  ctx.lineWidth = Math.max(1.5, radius * 0.12);
  if (ring) paintRing(Math.PI);
  const size = Math.round(radius * 2);
  const sprite = planetSprite(color, turn, radius > 40 ? 96 : undefined);
  ctx.drawImage(sprite, Math.round(x - radius), Math.round(y - radius), size, size);
  if (ring) paintRing(0);
  ctx.restore();
}

const EXHAUST_COLORS = ["#fff3d6", "#ffcd8b", "#f396bb", "#8f7fd6"];

/** Pixels that stream out behind the ship. `power` runs from 0 to 1. */
export function paintExhaust(ctx: Ctx, course: Course, progress: number, power: number, scale = 1) {
  const random = seededRandom(Math.floor(progress * 90));
  ctx.save();
  for (let puff = 0; puff < 28; puff++) {
    const t = progress - 0.014 - puff * 0.011;
    if (t < 0) break;
    const { x, y } = course(t);
    const spread = puff * 0.5 * scale;
    const size = Math.round((puff < 9 ? 4 : puff < 19 ? 3 : 2) * scale);
    ctx.globalAlpha = power * (1 - puff / 28);
    ctx.fillStyle = EXHAUST_COLORS[Math.floor(puff / 7)];
    ctx.fillRect(Math.round(x + (random() - 0.5) * spread), Math.round(y + (random() - 0.5) * spread), size, size);
  }
  ctx.restore();
}

/** Stars that streak past while the ship is under way. */
export function paintStreaks(ctx: Ctx, width: number, height: number, course: Course, progress: number, power: number) {
  const from = course(0);
  const to = course(1);
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const dx = (to.x - from.x) / length;
  const dy = (to.y - from.y) / length;
  const random = seededRandom(0x51a7);
  const wrap = (value: number, size: number) => ((value % size) + size) % size;

  ctx.save();
  ctx.setLineDash([]);
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 34; i++) {
    const depth = 0.3 + random() * 0.7;
    const travelled = progress * 900 * depth;
    const x = wrap(random() * width - dx * travelled, width);
    const y = wrap(random() * height - dy * travelled, height);
    const tail = 10 + power * 74 * depth;
    ctx.globalAlpha = power * depth * 0.55;
    ctx.strokeStyle = i % 5 === 0 ? "#c5b5ff" : "#a9bbe3";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx * tail, y + dy * tail);
    ctx.stroke();
  }
  ctx.restore();
}

/** Rings and sparks where the ship touches down. `force` from 0 to 1 makes a bigger burst. */
export function paintLanding(
  ctx: Ctx, { x, y }: Point, color: string, progress: number, force: number, scale: number,
) {
  const reach = 1 - (1 - progress) ** 3;
  const random = seededRandom(0xb0a7);
  ctx.save();
  ctx.setLineDash([]);
  ctx.globalAlpha = (1 - progress) ** 1.4;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  for (const delay of [0, 0.34]) {
    const ring = Math.max(0, reach - delay);
    if (!ring) continue;
    ctx.beginPath();
    ctx.arc(x, y, (15 + ring * (50 + force * 55)) * scale, 0, 2 * Math.PI);
    ctx.stroke();
  }
  const sparks = Math.round(12 + force * 24);
  for (let i = 0; i < sparks; i++) {
    const angle = ((i + random() * 0.8) / sparks) * 2 * Math.PI;
    const distance = (14 + reach * (34 + random() * (36 + force * 64))) * scale;
    ctx.fillStyle = i % 3 === 0 ? "#ffcd8b" : i % 3 === 1 ? color : "#f0effb";
    const size = Math.round((i % 4 === 0 ? 4 : 3) * scale);
    ctx.fillRect(Math.round(x + Math.cos(angle) * distance), Math.round(y + Math.sin(angle) * distance), size, size);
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
