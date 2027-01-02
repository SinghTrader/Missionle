"use client";

import { motion, useScroll, useSpring, type MotionStyle } from "motion/react";
import { useEffect, useRef } from "react";
import { PixelPlanet } from "@/components/motion/pixel-planet";
import { paintScout, STOP_COLORS } from "@/lib/map/paint";

const STEPS = [
  {
    title: "Plot a destination",
    text: "Type one valid answer to reveal its destination. You can try again if your answer doesn’t fit.",
  },
  {
    title: "Make the jump",
    text: "Every answer has a fixed course and jump length. Less obvious answers can make longer jumps.",
  },
  {
    title: "Finish the five",
    text: "After five jumps, see how far you landed from Home Base and share a spoiler-free Flight Report.",
  },
];

/** The rules as a short route. Scrolling flies the ship from one step to the next. */
export function HowToPlay() {
  const route = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: route, offset: ["start 0.8", "end 0.72"] });
  const flown = useSpring(scrollYProgress, { visualDuration: 0.35, bounce: 0 });

  return (
    <section className="wrap guide" id="how" aria-labelledby="how-title">
      <h2 id="how-title">How to play</h2>
      <motion.ol className="route" ref={route} style={{ "--flown": flown } as MotionStyle}>
        {STEPS.map(({ title, text }, index) => (
          <li className="route__step" key={title}>
            <PixelPlanet className="route__planet" color={STOP_COLORS[index]} detail={28} />
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
        <li className="route__track" role="presentation" aria-hidden="true"><Ship /></li>
      </motion.ol>
    </section>
  );
}

function Ship() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx) paintScout(ctx, 0, 0);
  }, []);
  return <canvas className="route__ship" ref={canvas} width={36} height={22} />;
}
