import { animate, type AnimationPlaybackControls } from "motion";
import { formatDistance, jumpTier } from "../missions/engine";
import type { Stop } from "../missions/types";
import { CRUISE, GLIDE, prefersReducedMotion } from "../motion";
import { curvePoint, fitCamera, lerp, mixCamera, pop, type Camera, type Point } from "./geometry";
import {
  paintBackdrop, paintCourse, paintExhaust, paintLanding, paintPlanet, paintScout, paintStreaks,
  STOP_COLORS, type Backdrop, type Course,
} from "./paint";
import { SPRITE_TURNS } from "./planet";

const LANDING_SECONDS = 0.95;
const TAP_RADIUS = 23;
const DRAG_THRESHOLD = 6;
const PAN_STEP = 38;
/** The ship and planets move at the pace of an old arcade game. */
const TICK_MS = 120;
const HOVER = [0, -1, -2, -2, -1, 0, 1, 1];
const SKY_DRIFT = 28;

export interface ChartScene {
  path: Stop[];
  /** The stop the ship is flying to, if it is under way. */
  target: Stop | null;
  /** Possible stops after the current one, or after the target during a flight. Empty when the mission is done. */
  uncharted: Stop[];
  focus: number;
}

interface ChartOptions {
  view: HTMLElement;
  sky: HTMLCanvasElement;
  route: HTMLCanvasElement;
  seed: string;
  backdrop: Backdrop;
  onSelect: (index: number) => void;
  /** Reports the ship's distance from Home Base while it flies. */
  onTravel: (distance: number) => void;
  /** The ship touched down at this point in the view. */
  onLand: (point: Point) => void;
  /** The landing is over and the next question can come in. */
  onArrive: () => void;
}

interface Flight {
  progress: number;
  landing: number;
  /** Null once the player takes over the camera. */
  camera: { from: Camera; to: Camera } | null;
}

/** Draws the flight map and handles its camera. React decides what is on it through `show`. */
export class StarChart {
  private readonly skyCtx: CanvasRenderingContext2D | null;
  private readonly routeCtx: CanvasRenderingContext2D | null;
  private readonly resizeObserver: ResizeObserver;
  private readonly sightObserver: IntersectionObserver;
  private readonly listeners = new AbortController();
  private readonly font: string;
  private scene: ChartScene | null = null;
  private flight: Flight | null = null;
  private camera: Camera = { x: 0, y: 0, scale: 0.1 };
  /** Where the camera is heading, so quick taps on zoom add up. */
  private goal: Camera = this.camera;
  /** How far the question marks have appeared, and the final line from Home Base. */
  private charted = 1;
  private measured = 0;
  private running: { journey?: AnimationPlaybackControls; camera?: AnimationPlaybackControls } = {};
  private width = 0;
  private height = 0;
  /** Planets, names and the ship grow along with the map. */
  private size = 1;
  private frame = 0;
  private arrival = 0;
  private ticker = 0;
  private tick = 0;
  private stops: Point[] = [];
  private drag: { id: number; x: number; y: number; camera: Camera; moved: boolean } | null = null;

  constructor(private readonly options: ChartOptions) {
    this.skyCtx = options.sky.getContext("2d");
    this.routeCtx = options.route.getContext("2d");
    this.font = getComputedStyle(options.view).getPropertyValue("--mono") || "monospace";
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(options.view);
    this.sightObserver = new IntersectionObserver(([entry]) => this.idle(entry.isIntersecting));
    this.sightObserver.observe(options.view);
    this.listenForPointer();
    void document.fonts.ready.then(() => this.redraw());
  }

  destroy() {
    this.resizeObserver.disconnect();
    this.sightObserver.disconnect();
    this.listeners.abort();
    this.running.journey?.stop();
    this.running.camera?.stop();
    window.clearInterval(this.ticker);
    cancelAnimationFrame(this.frame);
    cancelAnimationFrame(this.arrival);
    this.scene = null;
  }

  show(scene: ChartScene) {
    const previous = this.scene;
    this.scene = scene;
    if (!this.width) this.resize();

    if (scene.target && !previous?.target) this.depart(scene.path, scene.target, scene.uncharted);
    else if (!scene.target && scene.path !== previous?.path) this.settle(!previous);
    this.redraw();
  }

  /** Frames the whole route again. */
  fit() {
    const camera = this.framing();
    if (camera) this.moveCamera(camera);
  }

  zoom(factor: number) {
    this.moveCamera({ ...this.goal, scale: Math.max(0.016, Math.min(0.95, this.goal.scale * factor)) });
  }

  pan(horizontal: number, vertical: number) {
    const step = PAN_STEP / this.goal.scale;
    this.moveCamera({ ...this.goal, x: this.goal.x + horizontal * step, y: this.goal.y + vertical * step });
  }

  private framing(): Camera | null {
    if (!this.scene || !this.width) return null;
    const { path, target, uncharted } = this.scene;
    return fitCamera(target ? [...path, target] : [...path, ...uncharted], this.width, this.height, this.size);
  }

  private setCamera(camera: Camera) {
    this.running.camera?.stop();
    if (this.flight) this.flight.camera = null;
    this.camera = this.goal = camera;
    this.redraw();
  }

  private moveCamera(to: Camera) {
    if (prefersReducedMotion()) return this.setCamera(to);
    const from = this.camera;
    this.setCamera(from);
    this.goal = to;
    this.running.camera = animate(0, 1, {
      duration: 0.5,
      ease: GLIDE,
      onUpdate: t => {
        this.camera = mixCamera(from, to, t);
        this.redraw();
      },
    });
  }

  /** The ship is parked. Brings in the next question marks, or measures the finished route. */
  private settle(first: boolean) {
    this.running.journey?.stop();
    this.flight = null;
    const camera = this.framing();
    if (camera && first) this.setCamera(camera);
    else this.fit();

    const done = !this.scene?.uncharted.length;
    const still = prefersReducedMotion();
    this.charted = still ? 1 : 0;
    this.measured = still && done ? 1 : 0;
    if (still) return;
    this.running.journey = animate(0, 1, {
      duration: done ? 1.1 : 0.7,
      delay: done ? 0.35 : 0.1,
      ease: done ? GLIDE : "linear",
      onUpdate: t => {
        if (done) this.measured = t;
        else this.charted = t;
        this.redraw();
      },
    });
  }

  private depart(path: Stop[], target: Stop, uncharted: Stop[]) {
    const { onTravel, onLand, onArrive } = this.options;
    this.running.journey?.stop();
    this.running.camera?.stop();
    this.measured = 0;

    if (!this.width || prefersReducedMotion()) {
      this.flight = { progress: 1, landing: 1, camera: null };
      onTravel(target.distance);
      this.arrival = requestAnimationFrame(onArrive);
      return;
    }

    const start = path[path.length - 1];
    const flight: Flight = {
      progress: 0,
      landing: 0,
      camera: {
        from: this.camera,
        to: fitCamera([...path, target, ...uncharted], this.width, this.height, this.size),
      },
    };
    this.flight = flight;

    this.running.journey = animate(0, 1, {
      // A longer jump takes longer, so the distance is something you can feel.
      duration: 0.7 + target.jump / 2600,
      ease: CRUISE,
      onUpdate: t => {
        flight.progress = t;
        const ship = { x: lerp(start.x, target.x, t), y: lerp(start.y, target.y, t) };
        this.follow(flight, ship);
        onTravel(Math.hypot(ship.x, ship.y));
        this.redraw();
      },
      onComplete: () => {
        flight.progress = 1;
        onTravel(target.distance);
        onLand(this.project(target));
        this.running.journey = animate(0, 1, {
          duration: LANDING_SECONDS,
          ease: "linear",
          onUpdate: t => {
            flight.landing = t;
            this.redraw();
          },
          onComplete: onArrive,
        });
      },
    });
  }

  /** Swoops in on the ship halfway and pulls back out to show what lies ahead. */
  private follow({ camera, progress }: Flight, ship: Point) {
    if (!camera) return;
    const closeness = Math.sin(Math.PI * progress);
    const wide = mixCamera(camera.from, camera.to, progress);
    this.camera = this.goal = {
      x: lerp(wide.x, ship.x, closeness * 0.6),
      y: lerp(wide.y, ship.y, closeness * 0.6),
      scale: wide.scale * (1 + closeness * 0.5),
    };
  }

  private idle(visible: boolean) {
    window.clearInterval(this.ticker);
    if (!visible || prefersReducedMotion()) return;
    this.ticker = window.setInterval(() => {
      this.tick++;
      this.redraw();
    }, TICK_MS);
  }

  private resize() {
    const { view, sky, route, seed, backdrop } = this.options;
    const width = Math.round(view.clientWidth);
    const height = Math.round(view.clientHeight);
    if (!width || !height || (width === this.width && height === this.height)) return;

    this.width = width;
    this.height = height;
    this.size = Math.max(1, Math.min(1.65, width / 720));
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    route.width = Math.round(width * ratio);
    route.height = Math.round(height * ratio);
    this.routeCtx?.setTransform(ratio, 0, 0, ratio, 0, 0);

    // Half resolution, scaled up by CSS, keeps the stars pixelated. The margin leaves room to drift.
    sky.width = Math.ceil(width / 2 + SKY_DRIFT);
    sky.height = Math.ceil(height / 2 + SKY_DRIFT);
    if (this.skyCtx) paintBackdrop(this.skyCtx, seed, backdrop);

    const camera = this.framing();
    if (camera && !this.flight) this.setCamera(camera);
    else if (camera && this.flight?.camera) this.flight.camera.to = camera;
    this.redraw();
  }

  private redraw() {
    if (this.frame || !this.scene) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.paint();
    });
  }

  private project(point: Point): Point {
    return {
      x: this.width / 2 + (point.x - this.camera.x) * this.camera.scale,
      y: this.height / 2 - (point.y - this.camera.y) * this.camera.scale,
    };
  }

  private paint() {
    const { routeCtx: ctx, scene, flight } = this;
    if (!ctx || !scene || !this.width) return;
    const { path, target, uncharted, focus } = scene;
    const stops = path.map(stop => this.project(stop));
    const last = stops[stops.length - 1];
    this.stops = stops;

    const drift = (value: number) => Math.round(Math.tanh(value / 6000) * SKY_DRIFT);
    this.options.sky.style.transform = `translate(${-drift(this.camera.x)}px, ${drift(this.camera.y)}px)`;

    ctx.clearRect(0, 0, this.width, this.height);
    ctx.save();

    const end = target && this.project(target);
    const course: Course = end ? t => curvePoint(last, end, t) : () => last;
    const progress = flight?.progress ?? 0;
    const thrust = target ? Math.sin(Math.PI * progress) : 0;
    if (thrust) paintStreaks(ctx, this.width, this.height, course, progress, thrust);
    if (!target) this.paintUncharted(ctx, uncharted);

    ctx.strokeStyle = "#91f5d6";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 5]);
    for (let i = 1; i < stops.length; i++) paintCourse(ctx, t => curvePoint(stops[i - 1], stops[i], t));
    if (target) paintCourse(ctx, course, progress);
    ctx.setLineDash([]);

    if (this.measured && stops.length > 1) this.paintMeasure(ctx, stops[0], last);
    if (end && flight) this.paintTarget(ctx, end, target, stops.length, flight);

    for (const [index, stop] of stops.entries()) {
      if (index === focus || index === stops.length - 1) {
        ctx.strokeStyle = index === focus ? "#95f4dc" : "#bca5f2";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(stop.x, stop.y, (index ? 18 : 21) * this.size, 0, 2 * Math.PI);
        ctx.stroke();
      }
      this.paintStop(ctx, stop, index);
      // Narrow maps only have room for the first and the selected name.
      if (index === focus || index === 0 || (this.width >= 660 && stops.length > 1)) {
        this.paintLabel(ctx, stop, path[index].label);
      }
    }

    if (this.measured > 0.25 && stops.length > 1) {
      ctx.globalAlpha = Math.min(1, (this.measured - 0.25) * 4);
      this.paintLabel(ctx, this.measureSpot(stops), formatDistance(path[path.length - 1].distance * this.measured), "#ffcd8b");
      ctx.globalAlpha = 1;
    }

    if (thrust) paintExhaust(ctx, course, progress, thrust, this.size);
    this.paintShip(ctx, course(progress), thrust);
    ctx.restore();
  }

  private paintStop(ctx: CanvasRenderingContext2D, stop: Point, index: number, grown = 1) {
    const turn = (Math.floor(this.tick / 2) + index * 7) % SPRITE_TURNS;
    const radius = (index ? 13 : 16) * this.size * grown;
    paintPlanet(ctx, stop, radius, STOP_COLORS[index % STOP_COLORS.length], index === 3, turn);
  }

  /** Parked, the ship hovers over its planet. Under way, it sits on the course and comes closer. */
  private paintShip(ctx: CanvasRenderingContext2D, { x, y }: Point, thrust: number) {
    const hover = thrust ? 0 : HOVER[this.tick % HOVER.length];
    const size = (0.8 + thrust * 0.7) * this.size;
    ctx.save();
    ctx.translate(Math.round(x + lerp(8 * this.size, 0, thrust)), Math.round(y + lerp(-20 * this.size, 0, thrust) + hover));
    ctx.scale(size, size);
    paintScout(ctx, -17, -8);
    ctx.restore();
  }

  private paintTarget(
    ctx: CanvasRenderingContext2D, point: Point, target: Stop, index: number, { progress, landing }: Flight,
  ) {
    if (progress < 1) {
      ctx.save();
      ctx.strokeStyle = "#ffcd8b";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 4]);
      ctx.lineDashOffset = -progress * 60;
      ctx.beginPath();
      ctx.arc(point.x, point.y, (15 + 4 * Math.cos(progress * 6 * Math.PI)) * this.size, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.restore();
      return;
    }
    paintLanding(ctx, point, STOP_COLORS[index % STOP_COLORS.length], landing, jumpTier(target.jump), this.size);
    this.paintStop(ctx, point, index, pop(Math.min(1, landing / 0.4)));
    this.paintLabel(ctx, point, target.label);
  }

  private paintUncharted(ctx: CanvasRenderingContext2D, uncharted: Stop[]) {
    ctx.save();
    ctx.strokeStyle = "#a591d8a6";
    ctx.fillStyle = "#d9c9ff";
    ctx.lineWidth = 1;
    ctx.font = `700 13px ${this.font}`;
    ctx.textAlign = "center";
    ctx.setLineDash([3, 3]);
    for (const [index, stop] of uncharted.entries()) {
      const shown = Math.max(0, Math.min(1, this.charted * 2.2 - index * 0.5));
      if (!shown) continue;
      const { x, y } = this.project(stop);
      ctx.save();
      ctx.globalAlpha = Math.min(1, shown * 2);
      ctx.translate(x, y);
      ctx.scale(pop(shown) * this.size, pop(shown) * this.size);
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.fillText("?", 0, 5);
      ctx.restore();
    }
    ctx.restore();
  }

  /** The score is the straight line from Home Base, however much the route wandered. */
  private paintMeasure(ctx: CanvasRenderingContext2D, home: Point, last: Point) {
    const tip = { x: lerp(home.x, last.x, this.measured), y: lerp(home.y, last.y, this.measured) };
    ctx.save();
    ctx.strokeStyle = "#ffcd8b";
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.moveTo(home.x, home.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
    ctx.restore();
  }

  /** The place along the final line where its label covers the planets the least. */
  private measureSpot(stops: Point[]): Point {
    const last = stops[stops.length - 1];
    const spots = [0.5, 0.4, 0.6, 0.3, 0.7].map(t => {
      const spot = { x: lerp(stops[0].x, last.x, t), y: lerp(stops[0].y, last.y, t) };
      // Names are drawn below a point, so aim higher to end up just above the line.
      const label = { x: spot.x, y: spot.y - 23 * this.size - 24 };
      return { label, clearance: Math.min(...stops.map(stop => Math.hypot(stop.x - spot.x, stop.y - spot.y + 15))) };
    });
    return spots.reduce((best, spot) => (spot.clearance > best.clearance + 8 ? spot : best)).label;
  }

  private paintLabel(ctx: CanvasRenderingContext2D, stop: Point, label: string, color = "#f3edff") {
    const { size } = this;
    // A name stays near the edge while its planet is on screen, and leaves with it.
    if (stop.x < -16 || stop.x > this.width + 16) return;
    ctx.font = `700 ${Math.round(9 + size * 1.5)}px ${this.font}`;
    ctx.textAlign = "center";
    const text = label.length > 25 ? `${label.slice(0, 24)}…` : label;
    const box = Math.ceil(ctx.measureText(text).width) + 14;
    const x = Math.max(box / 2 + 5, Math.min(this.width - box / 2 - 5, stop.x));
    ctx.fillStyle = "#12132be8";
    ctx.fillRect(x - box / 2, stop.y + 23 * size, box, 18);
    ctx.fillStyle = color;
    ctx.fillText(text, x, stop.y + 23 * size + 13);
  }

  /** Drag to pan, tap a planet to select it. */
  private listenForPointer() {
    const { route, onSelect } = this.options;
    const { signal } = this.listeners;

    route.addEventListener("pointerdown", event => {
      if (event.button !== 0 || !event.isPrimary) return;
      this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, camera: this.camera, moved: false };
      route.setPointerCapture(event.pointerId);
    }, { signal });

    route.addEventListener("pointermove", event => {
      const { drag } = this;
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      if (!drag.moved) drag.camera = this.camera;
      drag.moved = true;
      const { scale } = drag.camera;
      this.setCamera({ scale, x: drag.camera.x - dx / scale, y: drag.camera.y + dy / scale });
    }, { signal });

    route.addEventListener("pointerup", event => {
      const { drag } = this;
      if (!drag || drag.id !== event.pointerId) return;
      this.drag = null;
      if (drag.moved) return;

      const rect = route.getBoundingClientRect();
      const distances = this.stops.map(stop =>
        Math.hypot(stop.x - event.clientX + rect.left, stop.y - event.clientY + rect.top));
      const nearest = distances.indexOf(Math.min(...distances));
      if (distances[nearest] < TAP_RADIUS * this.size) onSelect(nearest);
    }, { signal });

    route.addEventListener("pointercancel", () => { this.drag = null; }, { signal });
  }
}
