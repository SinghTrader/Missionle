"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent, type Ref } from "react";
import type { Backdrop } from "@/lib/map/paint";
import { StarChart, type ChartScene } from "@/lib/map/star-chart";
import { formatDistance } from "@/lib/missions/engine";
import { GLIDE } from "@/lib/motion";
import { LandingCallout, type Landing } from "./landing-callout";

export interface StarMapHandle {
  /** Frames the route and moves keyboard focus to the map. */
  reveal: () => void;
}

interface StarMapProps extends ChartScene {
  ref?: Ref<StarMapHandle>;
  seed: string;
  backdrop: Backdrop;
  /** The jump under way is the longest one the question allows. */
  longest: boolean;
  onSelect: (index: number) => void;
  onTravel: (distance: number) => void;
  onArrive: () => void;
}

const PAN: Record<string, [horizontal: number, vertical: number]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1],
};

export function StarMap({
  ref, seed, backdrop, path, target, longest, uncharted, focus, onSelect, onTravel, onArrive,
}: StarMapProps) {
  const view = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const route = useRef<HTMLCanvasElement>(null);
  const chart = useRef<StarChart | null>(null);
  const still = useReducedMotion();
  const [landing, setLanding] = useState<Landing | null>(null);

  const onLand = ({ x, y }: { x: number; y: number }) => {
    if (target) setLanding({ x, y, jump: target.jump, longest });
  };
  const callbacks = useRef({ onSelect, onTravel, onLand, onArrive });
  useEffect(() => { callbacks.current = { onSelect, onTravel, onLand, onArrive }; });

  useEffect(() => {
    if (!view.current || !sky.current || !route.current) return;
    const created = new StarChart({
      view: view.current,
      sky: sky.current,
      route: route.current,
      seed,
      backdrop,
      onSelect: index => callbacks.current.onSelect(index),
      onTravel: distance => callbacks.current.onTravel(distance),
      onLand: point => callbacks.current.onLand(point),
      onArrive: () => {
        setLanding(null);
        callbacks.current.onArrive();
      },
    });
    chart.current = created;
    return () => {
      created.destroy();
      chart.current = null;
    };
  }, [seed, backdrop]);

  useEffect(() => {
    chart.current?.show({ path, target, uncharted, focus });
  }, [seed, backdrop, path, target, uncharted, focus]);

  useImperativeHandle(ref, () => ({
    reveal() {
      chart.current?.fit();
      view.current?.focus();
    },
  }), []);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "+" || event.key === "=") chart.current?.zoom(1.25);
    else if (event.key === "-") chart.current?.zoom(0.8);
    else if (event.key === "Home") chart.current?.fit();
    else if (event.key in PAN) chart.current?.pan(...PAN[event.key]);
    else return;
    event.preventDefault();
  }

  const stop = path[focus];

  return (
    <motion.figure
      className="star-map"
      aria-labelledby="star-map-title"
      // The shutters of the cockpit window slide open.
      initial={still ? { opacity: 0 } : { clipPath: "inset(0% 50% 0% 50%)" }}
      animate={still ? { opacity: 1 } : { clipPath: "inset(-3% -3% -3% -3%)" }}
      transition={{ duration: 0.7, ease: GLIDE }}
    >
      <div
        ref={view}
        className="star-map__view"
        role="group"
        tabIndex={0}
        aria-label="Interactive flight map. Arrow keys pan, plus and minus zoom, and Home fits the route."
        onKeyDown={onKeyDown}
      >
        <canvas ref={sky} className="star-map__sky" aria-hidden="true" />
        <canvas ref={route} className="star-map__route" aria-hidden="true" />
        <LandingCallout landing={landing} />
        <div className="star-map__heading" id="star-map-title">Navigation chart</div>
        <div className="star-map__controls" role="group" aria-label="Map controls">
          <button type="button" className="outline" aria-label="Zoom in" onClick={() => chart.current?.zoom(1.25)}>+</button>
          <button type="button" className="outline" aria-label="Zoom out" onClick={() => chart.current?.zoom(0.8)}>−</button>
          <button type="button" className="outline" aria-label="Fit flight route" onClick={() => chart.current?.fit()}>Fit</button>
        </div>
      </div>
      <figcaption className="star-map__caption">
        <span>
          {focus ? `${stop.label} · ${formatDistance(stop.distance)} from Home Base` : "Home Base · 0 LY"}
        </span>
        <span className="star-map__legend" aria-hidden="true"><i /> Visited <i /> Uncharted</span>
      </figcaption>
    </motion.figure>
  );
}
