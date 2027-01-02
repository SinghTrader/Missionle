import { type Tier, TIERS } from "../game/tiers";
import { type Fact, routeFacts } from "./facts";
import { clamp, smoothstep } from "./pixels";
import { heightAt, PERFECT, PIXELS_PER_LY } from "./scale";

/** The lines an answer climbs past, counted from where it started. */
export interface Ladder { from: number; passed: number; since: number[] }

export interface Page {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** Screen position, in CSS pixels, of a height in the world. */
  y: (height: number) => number;
}

const number = new Intl.NumberFormat("en-US");
const AMBER = "#ffcd8b";

/** Sharp text on top of the pixel scene: facts, the ruler and the lines between the tiers. */
export class Ink {
  private facts: Fact[] = routeFacts(new Date().getUTCFullYear());

  constructor(private family: string) {}

  private write({ ctx }: Page, text: string, x: number, y: number, size: number, color: string, room = Infinity) {
    ctx.font = `${size}px ${this.family}`;
    const wide = ctx.measureText(text).width;
    if (wide > room) ctx.font = `${Math.max(13, (size * room) / wide)}px ${this.family}`;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  drawRuler(page: Page, strength: number, here: number) {
    const { ctx, width, height } = page;
    if (strength <= 0) return;
    const edge = width - (width < 700 ? 0 : 26);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    // The lowest and highest tick that are on screen.
    const low = Math.max(0, Math.floor((page.y(heightAt(0)) - height) / PIXELS_PER_LY / 20));
    const high = Math.min(PERFECT / 20, Math.ceil(page.y(heightAt(0)) / PIXELS_PER_LY / 20));
    for (let tick = low; tick <= high; tick++) {
      const y = Math.round(page.y(heightAt(tick * 20)));
      const labelled = tick % 5 === 0;
      ctx.globalAlpha = strength * (labelled ? 0.75 : 0.35);
      ctx.fillStyle = "#c5b5ff";
      ctx.fillRect(edge - (labelled ? 14 : 7), y, labelled ? 14 : 7, 2);
      if (labelled) this.write(page, number.format(tick * 20), edge - 20, y + 1, 17, "#c5b5ff");
    }
    const y = Math.round(page.y(heightAt(here)));
    ctx.globalAlpha = strength;
    ctx.fillStyle = AMBER;
    for (let step = 0; step < 4; step++) ctx.fillRect(edge - 10 + step * 2, y - step * 2, 2, step * 4 + 2);
    ctx.globalAlpha = 1;
  }

  drawFacts(page: Page, strength: number) {
    const { ctx, width, height } = page;
    if (strength <= 0) return;
    const phone = width < 700;
    const left = phone ? 14 : Math.max(28, width / 2 - 460);
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    for (const { ly, text, zone } of this.facts) {
      const y = page.y(heightAt(ly));
      if (y < -30 || y > height + 30) continue;
      const fade = smoothstep(0, 90, y) * smoothstep(0, 90, height - y);
      ctx.globalAlpha = strength * fade * (zone ? 1 : 0.85);
      const line = `${text}${zone ? "" : `  ${number.format(ly)} ly`}`;
      ctx.shadowColor = "#05060f";
      ctx.shadowBlur = 6;
      this.write(page, line, left, y, zone ? (phone ? 26 : 34) : (phone ? 18 : 21), zone ? "#84ecd1" : "#e4e1fb", width - left - 62);
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }

  /** `time` is in seconds, on the same clock as the moments in `ladder.since`. */
  drawLadder(page: Page, ladder: Ladder, strength: number, time: number) {
    const { ctx, width } = page;
    const reach = Math.min(460, width / 2 - 12);
    const phone = width < 700;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "right";
    TIERS.forEach((tier: Tier, index) => {
      const y = Math.round(page.y(heightAt(ladder.from + tier.points * 10)));
      if (y < -20 || y > page.height + 20) return;
      const passed = index < ladder.passed;
      const flash = passed ? clamp(1 - (time - ladder.since[index]) / 0.55) : 0;
      ctx.fillStyle = flash > 0.5 ? "#ffffff" : tier.color;
      ctx.globalAlpha = strength * (passed ? 0.45 + flash * 0.55 : 0.5);
      const spread = reach * (1 + flash * 0.12);
      const thick = flash > 0.4 ? 4 : 2;
      for (let x = -spread; x < spread; x += 14) ctx.fillRect(Math.round(width / 2 + x), y - thick / 2, 8, thick);
      ctx.globalAlpha = strength * (passed ? 0.6 + flash * 0.4 : 0.8);
      const inset = phone ? 48 : 4;
      this.write(page, `${tier.name.toUpperCase()} ${tier.points}`, width / 2 + reach - inset, y - 7, phone ? 18 : 20, flash > 0.5 ? "#ffffff" : tier.color);
    });
    ctx.globalAlpha = 1;
  }

  drawBubble(page: Page, text: string, x: number, y: number, strength: number) {
    const { ctx } = page;
    ctx.font = `20px ${this.family}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const width = Math.ceil(ctx.measureText(text).width) + 20;
    const left = clamp(x - width / 2, 6, page.width - width - 6);
    ctx.globalAlpha = strength;
    ctx.fillStyle = "#f4f2ff";
    ctx.fillRect(left, y - 15, width, 28);
    ctx.fillRect(left - 3, y - 12, width + 6, 22);
    ctx.fillRect(x - 3, y + 13, 6, 5);
    ctx.fillStyle = "#15122f";
    ctx.fillText(text, left + width / 2, y);
    ctx.globalAlpha = 1;
  }
}
