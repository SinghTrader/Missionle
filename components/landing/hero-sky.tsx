"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { PixelPlanet } from "@/components/motion/pixel-planet";
import { HeroRoute } from "@/lib/map/hero-route";
import { SETTLE } from "@/lib/motion";

/** The ship crosses from one planet to the other. Their places are set in landing.css. */
export function HeroSky() {
  const sky = useRef<HTMLDivElement>(null);
  const route = useRef<HTMLCanvasElement>(null);
  const { scrollYProgress } = useScroll({ target: sky, offset: ["start start", "end start"] });
  const far = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const near = useTransform(scrollYProgress, [0, 1], [0, -130]);

  useEffect(() => {
    if (!route.current) return;
    const flight = new HeroRoute(route.current);
    return () => flight.destroy();
  }, []);

  return (
    <div className="art" ref={sky} aria-hidden="true">
      <motion.div className="art__layer" style={{ y: far }}>
        <div className="art__stars" />
        <div className="orbit orbit--wide" />
        <div className="orbit orbit--narrow" />
        <div className="orbit orbit--cross" />
        <i className="spark spark--one">+</i>
        <i className="spark spark--two">+</i>
        <i className="spark spark--three">+</i>
      </motion.div>
      <motion.div className="art__layer" style={{ y: near }}>
        <canvas className="art__route" ref={route} />
        <motion.div className="planet planet--home" initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={SETTLE}>
          <PixelPlanet color="#a58bea" detail={60} period={40} />
        </motion.div>
        <motion.div
          className="planet planet--goal"
          initial={{ scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={{ ...SETTLE, delay: 0.1 }}
        >
          <PixelPlanet color="#80eed2" detail={36} period={28} />
        </motion.div>
      </motion.div>
    </div>
  );
}
