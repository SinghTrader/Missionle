import type { Stop } from "../missions/types";
import { curvePoint, fitCamera, lerp, smooth, type Camera, type Point } from "./geometry";
import { paintBackdrop, paintCourse, paintPlanet, paintScout, STOP_COLORS, type Backdrop } from "./paint";

const FLIGHT_MS = 920;
const TAP_RADIUS = 23;
const DRAG_THRESHOLD = 6;
const PAN_STEP = 38;

export interface ChartScene {
  path: Stop[];
  /** The stop the ship is flying to, if it is under way. */
  target: Stop | null;
  /** Possible stops after the current one, or after the target during a flight. */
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
  onArrive: () => void;
}

interface Flight {
  startedAt: number;
  progress: number;
  arrived: boolean;
  /** Null once the player takes over the camera. */
  camera: { from: Camera; to: Camera } | null;
}

/** Draws the flight map and handles its camera. React decides what is on it through `show`. */
export class StarChart {
  private readonly skyCtx: CanvasRenderingContext2D | null;
  private readonly routeCtx: CanvasRenderingContext2D | null;
  private readonly observer: ResizeObserver;
  private readonly listeners = new AbortController();
  private scene: ChartScene | null = null;
  private flight: Flight | null = null;
  private camera: Camera = { x: 0, y: 0, scale: 0.1 };
  private width = 0;
  private height = 0;
  private frame = 0;
  private stops: Point[] = [];
  private drag: { id: number; x: number; y: number; camera: Camera; moved: boolean } | null = null;

  constructor(private readonly options: ChartOptions) {
    this.skyCtx = options.sky.getContext("2d");
    this.routeCtx = options.route.getContext("2d");
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(options.view);
    this.listenForPointer();
  }

  destroy() {
    this.observer.disconnect();
    this.listeners.abort();
    cancelAnimationFrame(this.frame);
  }

  show(scene: ChartScene) {
    const previous = this.scene;
    this.scene = scene;
    if (!this.width) this.resize();

    if (scene.target && !previous?.target) {
      this.depart(scene.path, scene.target, scene.uncharted);
    } else if (!scene.target && scene.path !== previous?.path) {
      this.flight = null;
      this.fit();
    }
    this.redraw();
  }

  /** Frames the whole route again. */
  fit() {
    if (!this.scene || !this.width) return;
    const { path, target, uncharted } = this.scene;
    const visible = target ? [...path, target] : [...path, ...uncharted];
    this.camera = fitCamera(visible, this.width, this.height);
    if (this.flight) this.flight.camera = null;
    this.redraw();
  }

  zoom(factor: number) {
    this.takeCamera();
    this.camera = { ...this.camera, scale: Math.max(0.016, Math.min(0.95, this.camera.scale * factor)) };
    this.redraw();
  }

  pan(horizontal: number, vertical: number) {
    this.takeCamera();
    const step = PAN_STEP / this.camera.scale;
    this.camera = { ...this.camera, x: this.camera.x + horizontal * step, y: this.camera.y + vertical * step };
    this.redraw();
  }

  private takeCamera() {
    if (this.flight) this.flight.camera = null;
  }

  private depart(path: Stop[], target: Stop, uncharted: Stop[]) {
    const instant = !this.width || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.flight = {
      startedAt: instant ? -Infinity : performance.now(),
      progress: 0,
      arrived: false,
      camera: instant ? null : {
        from: this.camera,
        to: fitCamera([...path, target, ...uncharted], this.width, this.height),
      },
    };
    this.redraw();
  }

  private resize() {
    const { view, sky, route, seed, backdrop } = this.options;
    const rect = view.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    if (!width || !height || (width === this.width && height === this.height)) return;

    this.width = width;
    this.height = height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    route.width = Math.round(width * ratio);
    route.height = Math.round(height * ratio);
    this.routeCtx?.setTransform(ratio, 0, 0, ratio, 0, 0);

    // Half resolution, scaled up by CSS, keeps the stars pixelated.
    sky.width = Math.max(1, Math.ceil(width / 2));
    sky.height = Math.max(1, Math.ceil(height / 2));
    if (this.skyCtx) paintBackdrop(this.skyCtx, seed, backdrop);
    this.fit();
  }

  private redraw() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(now => {
      this.frame = 0;
      this.advance(now);
      this.paint();
    });
  }

  private advance(now: number) {
    const { flight } = this;
    if (!flight || flight.arrived) return;

    flight.progress = smooth(Math.min(1, Math.max(0, (now - flight.startedAt) / FLIGHT_MS)));
    if (flight.camera) {
      const { from, to } = flight.camera;
      this.camera = {
        x: lerp(from.x, to.x, flight.progress),
        y: lerp(from.y, to.y, flight.progress),
        scale: lerp(from.scale, to.scale, flight.progress),
      };
    }

    if (flight.progress < 1) {
      this.redraw();
    } else {
      flight.arrived = true;
      this.options.onArrive();
    }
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

    ctx.clearRect(0, 0, this.width, this.height);
    ctx.save();
    if (!target) this.paintUncharted(ctx, uncharted);

    ctx.strokeStyle = "#91f5d6";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 5]);
    for (let i = 1; i < stops.length; i++) paintCourse(ctx, stops[i - 1], stops[i]);

    let ship = last;
    if (target && flight) {
      const end = this.project(target);
      paintCourse(ctx, last, end, flight.progress);
      ship = curvePoint(last, end, flight.progress);
    }
    ctx.setLineDash([]);

    for (const [index, stop] of stops.entries()) {
      if (index === focus || index === stops.length - 1) {
        ctx.strokeStyle = index === focus ? "#95f4dc" : "#bca5f2";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(stop.x, stop.y, index ? 17 : 20, 0, 2 * Math.PI);
        ctx.stroke();
      }
      paintPlanet(ctx, stop, index ? 13 : 16, STOP_COLORS[index % STOP_COLORS.length], index === 3);
      // Narrow maps only have room for the first and the selected name.
      if (index === focus || index === 0 || (this.width >= 660 && stops.length > 1)) {
        this.paintLabel(ctx, stop, path[index].label);
      }
    }

    ctx.translate(Math.round(ship.x + 8), Math.round(ship.y - 20));
    ctx.scale(0.8, 0.8);
    paintScout(ctx, -17, -8);
    ctx.restore();
  }

  private paintUncharted(ctx: CanvasRenderingContext2D, uncharted: Stop[]) {
    ctx.strokeStyle = "#a591d8a6";
    ctx.fillStyle = "#d9c9ff";
    ctx.lineWidth = 1;
    ctx.font = "700 13px monospace";
    ctx.textAlign = "center";
    ctx.setLineDash([3, 3]);
    for (const stop of uncharted) {
      const { x, y } = this.project(stop);
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.fillText("?", x, y + 4);
    }
  }

  private paintLabel(ctx: CanvasRenderingContext2D, stop: Point, label: string) {
    ctx.font = "700 10px monospace";
    ctx.textAlign = "center";
    const text = label.length > 25 ? `${label.slice(0, 24)}…` : label;
    const box = Math.ceil(ctx.measureText(text).width) + 12;
    const x = Math.max(box / 2 + 5, Math.min(this.width - box / 2 - 5, stop.x));
    ctx.fillStyle = "#12132be8";
    ctx.fillRect(x - box / 2, stop.y + 23, box, 17);
    ctx.fillStyle = "#f3edff";
    ctx.fillText(text, x, stop.y + 35);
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
      drag.moved = true;
      this.takeCamera();
      const { scale } = this.camera;
      this.camera = { scale, x: drag.camera.x - dx / scale, y: drag.camera.y + dy / scale };
      this.redraw();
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
      if (distances[nearest] < TAP_RADIUS) onSelect(nearest);
    }, { signal });

    route.addEventListener("pointercancel", () => { this.drag = null; }, { signal });
  }
}
