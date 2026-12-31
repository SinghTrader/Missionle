"use client";

import { useEffect, useImperativeHandle, useRef, type KeyboardEvent, type Ref } from "react";
import type { Backdrop } from "@/lib/map/paint";
import { StarChart, type ChartScene } from "@/lib/map/star-chart";
import { formatDistance } from "@/lib/missions/engine";

export interface StarMapHandle {
  /** Frames the route and moves keyboard focus to the map. */
  reveal: () => void;
}

interface StarMapProps extends ChartScene {
  ref?: Ref<StarMapHandle>;
  seed: string;
  backdrop: Backdrop;
  onSelect: (index: number) => void;
  onArrive: () => void;
}

const PAN: Record<string, [horizontal: number, vertical: number]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1],
};

export function StarMap({
  ref, seed, backdrop, path, target, uncharted, focus, onSelect, onArrive,
}: StarMapProps) {
  const view = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const route = useRef<HTMLCanvasElement>(null);
  const chart = useRef<StarChart | null>(null);
  const callbacks = useRef({ onSelect, onArrive });

  useEffect(() => { callbacks.current = { onSelect, onArrive }; }, [onSelect, onArrive]);

  useEffect(() => {
    if (!view.current || !sky.current || !route.current) return;
    const created = new StarChart({
      view: view.current,
      sky: sky.current,
      route: route.current,
      seed,
      backdrop,
      onSelect: index => callbacks.current.onSelect(index),
      onArrive: () => callbacks.current.onArrive(),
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
    <figure className="star-map" aria-labelledby="star-map-title">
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
    </figure>
  );
}
