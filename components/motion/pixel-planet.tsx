"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { paintGlobe } from "@/lib/map/planet";

const FRAME_MS = 110;

interface PixelPlanetProps {
  color: string;
  /** Width in planet pixels. CSS decides how large it is on the page. */
  detail?: number;
  /** Seconds for one full turn. */
  period?: number;
  className?: string;
}

/** A slowly turning planet, drawn like the ones on the flight map. It rests while it is out of view. */
export function PixelPlanet({ color, detail = 48, period = 24, className = "" }: PixelPlanetProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const turn = useRef(0);
  const visible = useInView(canvas);
  const still = useReducedMotion();

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    paintGlobe(ctx, color, turn.current);
    if (!visible || still) return;

    const timer = window.setInterval(() => {
      turn.current = (turn.current + FRAME_MS / 1000 / period) % 1;
      paintGlobe(ctx, color, turn.current);
    }, FRAME_MS);
    return () => window.clearInterval(timer);
  }, [color, detail, period, still, visible]);

  return <canvas ref={canvas} className={`pixel-planet ${className}`} width={detail} height={detail} aria-hidden="true" />;
}
