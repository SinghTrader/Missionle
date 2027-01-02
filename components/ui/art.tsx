"use client";

import { useEffect, useRef } from "react";
import type { TierId } from "@/lib/game/tiers";
import { type PlanetKind, planetSprite, SPRITE_TURNS } from "@/lib/world/planet";
import { trophyStill } from "@/lib/world/trophies";
import { world } from "@/lib/world/world";

/** The thing an answer reached, as a picture. */
export function TierIcon({ tier, className = "" }: { tier: TierId; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const still = trophyStill(tier);
    const target = canvas.current;
    if (!target) return;
    target.width = still.width;
    target.height = still.height;
    target.getContext("2d")?.drawImage(still, 0, 0);
  }, [tier]);
  return <canvas className={`art ${className}`} ref={canvas} aria-hidden="true" />;
}

interface PlanetProps { color: string; kind?: PlanetKind; detail?: number; className?: string }

/** A planet that keeps turning. */
export function Planet({ color, kind, detail = 32, className = "" }: PlanetProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const target = canvas.current;
    const ctx = target?.getContext("2d");
    if (!target || !ctx) return;
    let turn = 0;
    const paint = () => {
      const sprite = planetSprite(color, turn, detail, kind);
      if (target.width !== sprite.width) target.width = target.height = sprite.width;
      ctx.clearRect(0, 0, target.width, target.height);
      ctx.drawImage(sprite, 0, 0);
    };
    paint();
    const timer = window.setInterval(() => {
      if (world.calm) return;
      turn = (turn + 1) % SPRITE_TURNS;
      paint();
    }, 130);
    return () => window.clearInterval(timer);
  }, [color, detail, kind]);
  return <canvas className={`art ${className}`} ref={canvas} aria-hidden="true" />;
}
