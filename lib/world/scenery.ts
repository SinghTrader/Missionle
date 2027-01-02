import { seededRandom } from "../hash";
import { clamp, clouds, createCanvas, lerp, noise, plot, type Rgb, rgb, threshold } from "./pixels";
import { planetSprite, type PlanetKind, SPRITE_TURNS } from "./planet";
import { heightAt } from "./scale";
import { sprites } from "./sprites";

/** The stretch of world that is on screen, with helpers to place things on it in art pixels. */
export interface View {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  grain: number;
  time: number;
  /** Screen row, in art pixels, of a height in the world. */
  row: (height: number, depth?: number) => number;
}

interface Landmark {
  /** Height in the world, in CSS pixels. */
  at: number;
  /** Half its size in art pixels, to skip it while it is off screen. */
  reach: number;
  /** Below 1 it drifts by more slowly, as if it were further away. */
  depth?: number;
  draw: (view: View, row: number) => void;
}

const stamp = ({ ctx }: View, image: HTMLCanvasElement, x: number, y: number) =>
  ctx.drawImage(image, Math.round(x - image.width / 2), Math.round(y - image.height / 2));

/** Left and right edges are where the action is not, so that is where the scenery goes. */
const beside = (view: View, side: -1 | 1, inset: number) =>
  view.width / 2 + side * Math.max(view.width * 0.29, view.width / 2 - inset);

function planet(at: number, side: -1 | 1, inset: number, size: number, color: string, kind: PlanetKind, depth = 0.82): Landmark {
  return {
    at, reach: size / 2, depth,
    draw: (view, row) => {
      const turn = Math.floor(view.time * (kind === "gas" ? 1.6 : 1)) % SPRITE_TURNS;
      stamp(view, planetSprite(color, turn, size, kind), beside(view, side, inset), row);
    },
  };
}

/** A planet with a ring that passes behind it and in front of it. */
function ringed(at: number, side: -1 | 1, inset: number, size: number, color: string, ring: string): Landmark {
  let halves: [HTMLCanvasElement, HTMLCanvasElement] | undefined;
  const width = Math.round(size * 2.3);
  const half = (front: boolean) => plot(width, width / 2, (x, y) => {
    const dx = x - width / 2;
    const dy = y - width / 4 + dx * 0.16;
    const distance = Math.hypot(dx, dy * 3.6) / (width / 2);
    if (distance > 0.97 || distance < 0.62 || (dy > 0) !== front) return null;
    if (distance > 0.77 && distance < 0.81) return null;
    return threshold(x, y) < 1.15 - distance * 0.7 ? rgb(ring) : null;
  });
  return {
    at, reach: size, depth: 0.82,
    draw: (view, row) => {
      halves ??= [half(false), half(true)];
      const x = beside(view, side, inset);
      stamp(view, halves[0], x, row);
      stamp(view, planetSprite(color, Math.floor(view.time) % SPRITE_TURNS, size, "gas"), x, row);
      stamp(view, halves[1], x, row);
    },
  };
}

/** A picture that is worked out once and then stays as it is. */
function still(at: number, side: -1 | 1, inset: number, size: number, color: (x: number, y: number) => Rgb | null, depth = 0.9): Landmark {
  let image: HTMLCanvasElement | undefined;
  return {
    at, reach: size / 2, depth,
    draw: (view, row) => {
      image ??= plot(size, size, (x, y) => color(x - size / 2 + 0.5, y - size / 2 + 0.5));
      stamp(view, image, beside(view, side, inset), row);
    },
  };
}

const shade = (colors: Rgb[], value: number, x: number, y: number): Rgb | null => {
  const level = clamp(value) * colors.length;
  const step = Math.floor(level) + (level % 1 > threshold(Math.floor(x + 500), Math.floor(y + 500)) ? 1 : 0);
  return step ? colors[Math.min(colors.length, step) - 1] : null;
};

/** TRAPPIST-1: a small red star with seven rocky planets in a row. */
const trappist: Landmark = {
  at: heightAt(41), reach: 20,
  draw: (view, row) => {
    const { ctx, time } = view;
    const x = beside(view, 1, 46);
    stamp(view, planetSprite("#e4506e", Math.floor(time) % SPRITE_TURNS, 12, "gas"), x, row);
    [9, 12, 15, 19, 23, 27, 32].forEach((orbit, index) => {
      const angle = time * (2.4 / (index + 2)) + index * 1.9;
      const behind = Math.sin(angle) < 0;
      if (behind && Math.abs(Math.cos(angle) * orbit) < 6) return;
      ctx.fillStyle = ["#a9adc9", "#ffcd8b", "#84ecd1", "#a9b8ff", "#84ecd1", "#c5b5ff", "#8f88c6"][index];
      const size = behind ? 1 : 2;
      ctx.fillRect(Math.round(x + Math.cos(angle) * orbit), Math.round(row + Math.sin(angle) * orbit * 0.16), size, size);
    });
  },
};

/** Gaia BH1: nothing, with a thin bright edge and a companion star going around it. */
const gaia: Landmark = {
  at: heightAt(1600), reach: 34,
  draw: (view, row) => {
    const { ctx, time } = view;
    const x = beside(view, 1, 44);
    const angle = time * 0.7;
    const star = () => {
      ctx.fillStyle = "#fff3c4";
      const sx = Math.round(x + Math.cos(angle) * 30);
      const sy = Math.round(row + Math.sin(angle) * 9);
      ctx.fillRect(sx - 2, sy - 1, 5, 3);
      ctx.fillRect(sx - 1, sy - 2, 3, 5);
    };
    if (Math.sin(angle) < 0) star();
    ctx.fillStyle = "#03030a";
    for (let y = -13; y <= 13; y++) {
      const half = Math.round(Math.sqrt(169 - y * y));
      ctx.fillRect(Math.round(x) - half, Math.round(row) + y, half * 2 + 1, 1);
    }
    for (let step = 0; step < 90; step++) {
      const a = (step / 90) * Math.PI * 2;
      ctx.fillStyle = Math.cos(a - angle) > 0.55 ? "#ffcd8b" : Math.cos(a - angle) > -0.2 ? "#8a4a9a" : "#35255f";
      ctx.fillRect(Math.round(x + Math.cos(a) * 14), Math.round(row + Math.sin(a) * 14), 1, 1);
    }
    if (Math.sin(angle) >= 0) star();
  },
};

/** A pulsar: a tiny star that sweeps two beams around like a lighthouse. */
const pulsar: Landmark = {
  at: heightAt(3880), reach: 46,
  draw: (view, row) => {
    const { ctx, time } = view;
    const x = Math.round(beside(view, -1, 48));
    const angle = time * 2.2;
    ctx.fillStyle = "#a9f7e4";
    for (let reach = 4; reach < 46; reach++) {
      const fade = 1 - reach / 46;
      if (threshold(reach, Math.round(time * 20)) > fade * 1.1) continue;
      for (const side of [-1, 1]) {
        ctx.fillRect(Math.round(x + Math.cos(angle) * reach * side), Math.round(row + Math.sin(angle) * reach * 0.5 * side), 1, 1);
      }
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 1, Math.round(row) - 1, 3, 3);
  },
};

const ICE = ["#123a5c", "#1f6f8f", "#4fb8d0", "#b8f4ff"].map(rgb);
const boomerang = still(heightAt(4960), 1, 46, 76, (x, y) => {
  const angle = Math.abs(Math.atan2(y * 1.1, x * 0.62));
  const lobe = Math.abs(angle - Math.PI / 2);
  const distance = Math.hypot(x, y) / 37;
  return shade(ICE, (1 - distance) * clamp(1.35 - lobe * 1.5) * (0.5 + clouds(x * 0.08 + 9, y * 0.08, 3)) * 1.35, x, y);
});

const CRAB = ["#3a1c5c", "#7a3f9a", "#e8688f", "#ffb36b", "#fff3c4"].map(rgb);
const crab = still(heightAt(6460), 1, 44, 80, (x, y) => {
  const distance = Math.hypot(x, y * 1.25) / 39;
  const thread = 1 - Math.abs(clouds(x * 0.07 + 31, y * 0.07 + 5, 4) - 0.5) * 7;
  return shade(CRAB, clamp(1.15 - distance) * (0.25 + clamp(thread) * 0.95), x, y);
});

/** A dark, quiet planet that only shows its edge. */
const coal = still(heightAt(770), 1, 40, 44, (x, y) => {
  const distance = Math.hypot(x, y) / 21;
  if (distance > 1) return null;
  const edge = clamp((distance - 0.72) * 3.2) * clamp((-x - y) / 26 + 0.35);
  return shade(["#100a1c", "#3a1530", "#a33a3a"].map(rgb), 0.3 + edge * 0.8, x, y);
});

/** Columns of dust, lit from above by the stars that are forming in them. */
const pillars: Landmark = (() => {
  let image: HTMLCanvasElement | undefined;
  const towers = [
    { x: 0.2, width: 0.11, top: 0.04 }, { x: 0.33, width: 0.08, top: 0.3 }, { x: 0.79, width: 0.1, top: 0.2 }, { x: 0.9, width: 0.07, top: 0.46 },
  ];
  const DUST = ["#0c0a14", "#24151c", "#4f2a24", "#a8603a", "#ffcf8a"].map(rgb);
  return {
    at: heightAt(6870), reach: 130,
    draw: (view: View, row: number) => {
      image ??= plot(view.width, 240, (x, y) => {
        let best: Rgb | null = null;
        for (const tower of towers) {
          const down = y / 240 - tower.top;
          if (down < 0) continue;
          const sway = (noise(y * 0.035 + tower.x * 50, 3) - 0.5) * 0.11;
          const width = tower.width * (0.5 + clouds(y * 0.05, tower.x * 90, 3)) * clamp(down * 9, 0.15, 1) * (1 + down * 0.9);
          const across = (x / view.width - tower.x - sway) / (width / 2) + (noise(x * 0.14, y * 0.1) - 0.5) * 0.7;
          if (Math.abs(across) > 1) continue;
          const rim = clamp(1 - down * 1.5) * clamp(Math.abs(across) * 1.5 - 0.5) + clamp(1 - down * 14);
          best = shade(DUST, 0.22 + rim * 0.75 + (clouds(x * 0.08, y * 0.05, 3) - 0.5) * 0.35, x, y) ?? DUST[0];
        }
        // The dust gets thinner towards the bottom.
        return y > 170 && threshold(x, y) < (y - 170) / 70 ? null : best;
      });
      view.ctx.drawImage(image, 0, Math.round(row - 120));
    },
  };
})();

const passing = (at: number, name: "plane" | "balloon" | "station" | "saucer", speed: number, offset: number): Landmark => ({
  at, reach: 12,
  draw: (view, row) => {
    const image = sprites()[name];
    const lane = view.width + 60;
    const x = ((((view.time * speed + offset * lane) % lane) + lane) % lane) - 30;
    stamp(view, image, x, row + Math.sin(view.time * 1.3) * 1.5);
    if (view.time % 1.2 < 0.15 && name !== "balloon") {
      view.ctx.fillStyle = "#e4506e";
      view.ctx.fillRect(Math.round(x), Math.round(row), 2, 1);
    }
  },
});

const LANDMARKS: Landmark[] = [
  passing(560, "plane", 9, 0.2),
  passing(980, "balloon", 1.4, 0.74),
  passing(1420, "station", 6, 0.12),
  planet(1800, 1, 42, 66, "#c4c6e6", "moon", 1),
  planet(2110, -1, 26, 22, "#e0704f", "rock", 1),
  planet(2390, -1, 8, 92, "#e0a878", "gas", 1),
  ringed(2760, 1, 30, 30, "#f0d59a", "#c5b5ff"),
  trappist,
  planet(heightAt(250), -1, 30, 34, "#6d8bff", "gas"),
  planet(heightAt(470), 1, 22, 48, "#84ecd1", "rock"),
  coal,
  planet(heightAt(1020), 1, 34, 26, "#ffcd8b", "gas"),
  gaia,
  ringed(heightAt(2060), -1, 40, 34, "#c5b5ff", "#84ecd1"),
  planet(heightAt(2420), 1, 20, 58, "#e36a92", "gas"),
  passing(heightAt(2980), "saucer", 11, 0.4),
  planet(heightAt(3330), 1, 30, 30, "#3f5f8f", "rock"),
  pulsar,
  planet(heightAt(4420), 1, 18, 64, "#ff9f6b", "gas"),
  boomerang,
  ringed(heightAt(5420), 1, 40, 38, "#62d8d0", "#ffcd8b"),
  planet(heightAt(5860), -1, 24, 52, "#a884f0", "rock"),
  crab,
  pillars,
];

const CLOUD = ["#6a3f8f", "#b4609c", "#f0909a", "#ffc9a0", "#ffe9cf"].map(rgb);

/** A cloud with a flat bottom that catches the first light of the day. */
function paintCloud(seed: number): HTMLCanvasElement {
  const random = seededRandom(seed * 7919 + 3);
  const width = 46 + Math.floor(random() * 46);
  const height = 18 + Math.floor(random() * 8);
  const puffs = Array.from({ length: 7 }, (_, index) => {
    const x = (index + 0.5) / 7;
    return { x: x * width, r: (0.35 + random() * 0.65) * height * 0.62 * Math.sin(Math.PI * clamp(x, 0.12, 0.88)) };
  });
  return plot(width, height, (x, y) => {
    const base = height * 0.74;
    if (y > base + noise(x * 0.2, seed) * 3) return null;
    let depth = -1;
    for (const puff of puffs) depth = Math.max(depth, 1 - Math.hypot(x - puff.x, (y - base) * 0.95) / Math.max(1, puff.r));
    if (depth < 0) return null;
    return shade(CLOUD, 0.34 + (y / base) * 0.5 + (noise(x * 0.25, y * 0.25 + seed) - 0.5) * 0.4, x, y) ?? CLOUD[0];
  });
}

const HILLS = [
  { color: "#4a2f6e", reach: 15, size: 0.022, seed: 3 },
  { color: "#2e2154", reach: 10, size: 0.037, seed: 40 },
  { color: "#16122f", reach: 4, size: 0.06, seed: 77 },
];

export class Scenery {
  private clouds = [1, 2, 3, 4, 5].map(paintCloud);
  private ground: HTMLCanvasElement;
  private readonly hillTop = 30;

  constructor(private width: number, height: number) {
    this.ground = this.paintGround(Math.ceil(height * 0.6) + this.hillTop);
  }

  /** Hills against the sunrise, and below them dark soil with a few things hidden in it. */
  private paintGround(height: number): HTMLCanvasElement {
    const { canvas, ctx } = createCanvas(this.width, height);
    const middle = this.width / 2;
    for (const { color, reach, size, seed } of HILLS) {
      ctx.fillStyle = color;
      for (let x = 0; x < this.width; x++) {
        // The hills make room for the launch pad.
        const edge = clamp(Math.abs(x - middle) / (this.width * 0.3), 0.15, 1);
        const top = Math.round(this.hillTop - clouds(x * size + seed, seed, 3) * reach * edge * 1.9 + (reach < 5 ? 1 : 0));
        ctx.fillRect(x, top, 1, height - top);
      }
    }
    const soil = plot(this.width, height - this.hillTop, (x, y) => {
      if (y < 2) return rgb("#16122f");
      const layer = y + (noise(x * 0.03, 5) - 0.5) * 12;
      const dark = lerp(0.9, 0, clamp(layer / 60));
      const band = Math.floor(layer / 13) % 2 ? 0.12 : 0;
      return rgb(dark + band > threshold(x, y) ? "#14112c" : "#0d0b20");
    });
    ctx.drawImage(soil, 0, this.hillTop);
    const { fossil } = sprites();
    ctx.drawImage(fossil, Math.round(this.width * 0.06), this.hillTop + 34);
    const random = seededRandom(12);
    ctx.fillStyle = "#221e45";
    for (let index = 0; index < this.width / 5; index++) {
      ctx.fillRect(Math.floor(random() * this.width), this.hillTop + 6 + Math.floor(random() * 90), 1 + Math.floor(random() * 3), 1);
    }
    return canvas;
  }

  draw(view: View) {
    for (const landmark of LANDMARKS) {
      const row = view.row(landmark.at, landmark.depth);
      if (row > -landmark.reach - 8 && row < view.height + landmark.reach + 8) landmark.draw(view, row);
    }
    this.drawClouds(view);
    this.drawGround(view);
  }

  private drawClouds(view: View) {
    const lanes = [[150, 2.2, 0.1], [235, 1.4, 0.62], [330, 1.8, 0.34], [430, 1.1, 0.86], [620, 0.9, 0.5], [760, 1.3, 0.05]];
    lanes.forEach(([at, speed, offset], index) => {
      const row = view.row(at);
      if (row < -30 || row > view.height + 30) return;
      const lane = view.width + 120;
      for (const copy of [0, 0.52]) {
        const x = ((view.time * speed + (offset + copy) * lane) % lane) - 60;
        view.ctx.globalAlpha = 0.92 - index * 0.09;
        stamp(view, this.clouds[(index + (copy ? 2 : 0)) % this.clouds.length], x, row);
      }
    });
    view.ctx.globalAlpha = 1;
  }

  private drawGround(view: View) {
    const { ctx, time, width } = view;
    const horizon = Math.round(view.row(0));
    if (horizon - this.hillTop > view.height) return;
    ctx.drawImage(this.ground, 0, horizon - this.hillTop);
    const { base, dish, tower } = sprites();
    const middle = Math.round(width / 2);
    const baseX = Math.round(Math.max(2, middle - width * 0.34));
    ctx.drawImage(base, baseX, horizon - base.height + 1);
    ctx.drawImage(dish, Math.round(Math.min(width - 12, middle + width * 0.3)), horizon - dish.height + 1);
    ctx.drawImage(tower, middle - 25, horizon - tower.height + 1);

    const light = (x: number, y: number, color: string, on: boolean) => {
      if (!on) return;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 2, 1);
    };
    light(middle - 19, horizon - tower.height + 2, "#ff8a5c", time % 1.6 < 0.8);
    light(baseX + 9, horizon - base.height + 3, "#ff8a5c", time % 2.2 < 0.4);
    for (let index = 0; index < 5; index++) {
      const on = Math.floor(time * 4) % 5 === index;
      light(middle - 16 - index * 7, horizon + 2, on ? "#ffcd8b" : "#5a3a5c", true);
      light(middle + 14 + index * 7, horizon + 2, on ? "#ffcd8b" : "#5a3a5c", true);
    }
    ctx.fillStyle = "#2c2852";
    ctx.fillRect(middle - 13, horizon, 26, 2);
    ctx.fillStyle = "#454072";
    ctx.fillRect(middle - 13, horizon, 26, 1);
  }
}
