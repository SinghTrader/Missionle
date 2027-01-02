import { animate, type AnimationPlaybackControls } from "motion";
import { CRUISE, prefersReducedMotion } from "../motion";
import { paintCourse, paintExhaust, paintScout, type Course } from "./paint";

const TICK_MS = 120;
const HOVER = [0, -1, -2, -2, -1, 0, 1, 1];

/** Flies the ship across the front page once, then lets it hover over its destination. */
export class HeroRoute {
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly resizeObserver: ResizeObserver;
  private readonly sightObserver: IntersectionObserver;
  private readonly flight: AnimationPlaybackControls | null = null;
  private progress = 0;
  private tick = 0;
  private ticker = 0;
  private width = 0;
  private height = 0;
  private course: Course = () => ({ x: 0, y: 0 });

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d");
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.sightObserver = new IntersectionObserver(([entry]) => this.idle(entry.isIntersecting));
    this.sightObserver.observe(canvas);

    if (prefersReducedMotion()) {
      this.progress = 1;
      return;
    }
    this.flight = animate(0, 1, {
      duration: 2.6,
      delay: 0.5,
      ease: CRUISE,
      onUpdate: t => {
        this.progress = t;
        this.paint();
      },
    });
  }

  destroy() {
    this.flight?.stop();
    this.resizeObserver.disconnect();
    this.sightObserver.disconnect();
    window.clearInterval(this.ticker);
  }

  private idle(visible: boolean) {
    window.clearInterval(this.ticker);
    if (!visible || prefersReducedMotion()) return;
    this.ticker = window.setInterval(() => {
      this.tick++;
      if (this.progress === 1) this.paint();
    }, TICK_MS);
  }

  private resize() {
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * ratio);
    this.canvas.height = Math.round(this.height * ratio);
    this.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);

    const style = getComputedStyle(this.canvas);
    const place = (name: string) => parseFloat(style.getPropertyValue(name)) / 100;
    const from = { x: place("--home-x") * this.width, y: place("--home-y") * this.height };
    // The ship stops right above the planet, which covers the end of the course.
    const above = (this.canvas.parentElement?.querySelector(".planet--goal")?.clientHeight ?? 0) / 2 + 12;
    const to = { x: place("--goal-x") * this.width, y: place("--goal-y") * this.height - above };
    const dip = { x: place("--dip-x") * this.width, y: place("--dip-y") * this.height };
    this.course = t => ({
      x: (1 - t) ** 2 * from.x + 2 * t * (1 - t) * dip.x + t ** 2 * to.x,
      y: (1 - t) ** 2 * from.y + 2 * t * (1 - t) * dip.y + t ** 2 * to.y,
    });
    this.paint();
  }

  private paint() {
    const { ctx, course, progress } = this;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#b4a1dd55";
    ctx.setLineDash([3, 8]);
    paintCourse(ctx, course);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "#91f5d6";
    ctx.setLineDash([7, 5]);
    if (progress) paintCourse(ctx, course, progress);
    ctx.setLineDash([]);

    const thrust = Math.sin(Math.PI * progress);
    if (progress < 1) paintExhaust(ctx, course, progress, thrust);
    const { x, y } = course(progress);
    const hover = progress === 1 ? HOVER[this.tick % HOVER.length] : 0;
    paintScout(ctx, Math.round(x - 17), Math.round(y - 8 + hover));
  }
}
