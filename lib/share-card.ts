import { hash, seededRandom } from "./hash";
import { bounds, curvePoint } from "./map/geometry";
import { paintCourse, paintPlanet, STOP_COLORS } from "./map/paint";
import { formatDistance } from "./missions/engine";
import type { Stop } from "./missions/types";

const SIZE = 1080;

interface ShareCard {
  /** Second line of the card, such as "FLIGHT REPORT / MISSION 028". */
  heading: string;
  path: Stop[];
  seed: string;
}

/** Draws the square result card. It shows the route's shape but none of the answers. */
export async function drawShareCard({ heading, path, seed }: ShareCard): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#101229";
  ctx.fillRect(0, 0, SIZE, SIZE);
  const random = seededRandom(hash(seed));
  ctx.fillStyle = "#8a74bb";
  for (let i = 0; i < 245; i++) {
    const x = Math.floor(random() * SIZE);
    const y = Math.floor(random() * SIZE);
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.lineWidth = 3;
  ctx.strokeStyle = "#8572b8";
  ctx.strokeRect(56, 56, 968, 968);

  const write = (text: string, x: number, y: number, size: number, color: string) => {
    ctx.font = `700 ${size}px monospace`;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y, 880);
  };
  write("MISSIONLE", 94, 151, 44, "#9af4d9");
  write(heading, 94, 237, 31, "#cfbaff");
  write(formatDistance(path[path.length - 1].distance), 92, 381, 100, "#f5eeff");
  write("FROM HOME BASE", 95, 445, 27, "#d0bff0");
  write(`Play at ${window.location.hostname}`, 94, 952, 31, "#9af4d9");

  const { minX, maxX, minY, maxY } = bounds(path);
  const scale = Math.min(780 / Math.max(1, maxX - minX), 250 / Math.max(1, maxY - minY));
  const stops = path.map(stop => ({
    x: 540 + (stop.x - (minX + maxX) / 2) * scale,
    y: 680 - (stop.y - (minY + maxY) / 2) * scale,
  }));

  ctx.lineWidth = 5;
  ctx.strokeStyle = "#8cf0d9";
  ctx.setLineDash([12, 8]);
  for (let i = 1; i < stops.length; i++) paintCourse(ctx, t => curvePoint(stops[i - 1], stops[i], t));
  ctx.setLineDash([]);
  stops.forEach((stop, index) => paintPlanet(ctx, stop, 13, STOP_COLORS[index % STOP_COLORS.length], index === 3));

  return new Promise(resolve => canvas.toBlob(resolve, "image/png"));
}
