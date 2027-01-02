"use client";

import { animate } from "motion/react";
import { useEffect, useRef } from "react";
import { lightYears } from "@/lib/game/mission";
import { world } from "@/lib/world/world";

interface CountUpProps { value: number; seconds?: number; delay?: number; from?: number }

/** A number that runs up to its value. Screen readers only get the value itself. */
export function CountUp({ value, seconds = 0.9, delay = 0, from = 0 }: CountUpProps) {
  const text = useRef<HTMLSpanElement>(null);
  const shown = useRef(from);
  useEffect(() => {
    const show = (next: number) => {
      shown.current = next;
      if (text.current) text.current.textContent = lightYears(next);
    };
    if (world.calm || shown.current === value) return show(value);
    const run = animate(shown.current, value, { duration: seconds, delay, ease: "easeOut", onUpdate: show });
    return () => run.stop();
  }, [value, seconds, delay]);
  return (
    <>
      <span ref={text} aria-hidden="true">{lightYears(from)}</span>
      <span className="sr-only">{lightYears(value)}</span>
    </>
  );
}
