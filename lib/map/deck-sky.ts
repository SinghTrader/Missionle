import { seededRandom } from "../hash";
import { paintScout } from "./paint";

const STARS = ["#6e75ad", "#a9bbe3", "#dcc7fa", "#f7e6bf"];
const BANDS = ["#18183a", "#25204b", "#3c285a", "#523465", "#724771", "#a05b7a", "#d7828b", "#f4b39b"];

/** The full-screen pixel sky behind the practice and archive decks. */
export function paintDeckSky(canvas: HTMLCanvasElement) {
  const area = canvas.getBoundingClientRect();
  const scale = Math.max(2, Math.ceil(area.width / 670));
  const width = Math.max(1, Math.ceil(area.width / scale));
  const height = Math.max(1, Math.ceil(area.height / scale));
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  const night = ctx.createLinearGradient(0, 0, 0, height);
  night.addColorStop(0, "#0b1030");
  night.addColorStop(0.58, "#221846");
  night.addColorStop(1, "#100d29");
  ctx.fillStyle = night;
  ctx.fillRect(0, 0, width, height);

  const random = seededRandom(0x7e35b294);
  const count = Math.min(540, Math.round((width * height) / 290));
  for (let i = 0; i < count; i++) {
    const x = Math.floor(random() * width);
    const y = Math.floor(random() * height);
    const size = random() > 0.96 ? 2 : 1;
    ctx.fillStyle = STARS[Math.floor(random() * STARS.length)];
    ctx.fillRect(x, y, size, size);
    if (size === 2) {
      ctx.fillRect(x - 2, y, 1, 1);
      ctx.fillRect(x + 3, y, 1, 1);
      ctx.fillRect(x, y - 2, 1, 1);
      ctx.fillRect(x, y + 3, 1, 1);
    }
  }

  paintHorizon(ctx, width, height);
  if (width > 250) paintScout(ctx, Math.floor(width * 0.065), Math.floor(height * 0.61));
}

function paintHorizon(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const radius = Math.max(72, Math.floor(Math.min(width, height) * 0.54));
  const cx = Math.floor(width * 0.88);
  const cy = Math.floor(height + radius * 0.44);

  for (let y = Math.max(0, cy - radius); y < height; y++) {
    const dy = (y - cy) / radius;
    const edge = Math.floor(radius * Math.sqrt(1 - dy * dy));
    for (let x = Math.max(0, cx - edge); x < Math.min(width, cx + edge); x++) {
      const dx = (x - cx) / radius;
      const edgeLight = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
      const texture = Math.sin(x / 14 + y / 4) + Math.cos(x / 9 - y / 8);
      const dither = ((x + y) & 1) * 0.55;
      const shade = Math.floor(7.5 - edgeLight * 11 + texture + dither + dx * 1.7);
      ctx.fillStyle = BANDS[Math.max(0, Math.min(7, shade))];
      ctx.fillRect(x, y, 1, 1);
    }
  }
}
