"use client";

import { MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";
import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Game, warmUp } from "@/lib/browser/game";
import { keyboardIsOpen } from "@/lib/browser/keyboard";
import { getSettings, onSettings, useSettings } from "@/lib/browser/settings";
import { sound, unlockSound } from "@/lib/browser/sound";
import type { Plan } from "@/lib/game/mission";
import { world } from "@/lib/world/world";
import { GameScreen } from "./game/game-screen";
import { Menu } from "./menu";

interface Play { game: Game | null; play: (plan: Plan) => void; stop: () => void }

const PlayContext = createContext<Play>({ game: null, play: () => {}, stop: () => {} });

/** Starts a mission from any page. */
export const usePlay = () => use(PlayContext);

/** The world behind every page, drawn on two canvases: one with big pixels and one with sharp text. */
function Stage() {
  const scene = useRef<HTMLCanvasElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!scene.current || !ink.current) return;
    const detach = world.attach(scene.current, ink.current);
    const applyCalm = () => world.setCalm(getSettings().calm);
    applyCalm();
    const unwatch = onSettings(applyCalm);

    // The part of the screen that a phone keyboard leaves free.
    const viewport = window.visualViewport;
    const measure = () => {
      // Zooming in with two fingers changes the same numbers, but should not move anything.
      if (!viewport || viewport.scale > 1.01) return;
      const { style } = document.documentElement;
      style.setProperty("--visible", `${viewport.height}px`);
      // iPhones keep reporting the last offset after the keyboard has closed.
      style.setProperty("--shift", `${keyboardIsOpen() ? viewport.offsetTop : 0}px`);
    };
    measure();
    viewport?.addEventListener("resize", measure);
    viewport?.addEventListener("scroll", measure);
    window.addEventListener("focusin", measure);

    const poke = (event: PointerEvent) => {
      const { target } = event;
      if (target instanceof Element && target.closest("button, a, input, dialog, details, [data-solid]")) return;
      const shift = parseFloat(document.documentElement.style.getPropertyValue("--shift")) || 0;
      if (world.poke(event.clientX, event.clientY - shift)) sound.click();
    };
    window.addEventListener("pointerdown", poke);
    return () => {
      detach();
      unwatch();
      viewport?.removeEventListener("resize", measure);
      viewport?.removeEventListener("scroll", measure);
      window.removeEventListener("focusin", measure);
      window.removeEventListener("pointerdown", poke);
    };
  }, []);

  return (
    <div className="stage" aria-hidden="true">
      <canvas className="stage__scene" ref={scene} />
      <canvas className="stage__ink" ref={ink} />
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { scanlines, calm } = useSettings();
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState<{ game: Game; path: string } | null>(null);
  // Following a link ends the mission, also halfway. The daily one can be picked up again.
  const game = active?.path === path ? active.game : null;

  useEffect(() => {
    if (game) return () => game.close();
    void (path === "/" ? world.home() : world.away());
  }, [game, path]);

  useEffect(() => {
    const timer = window.setTimeout(warmUp, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const play = useCallback((plan: Plan) => {
    unlockSound();
    const next = new Game(plan);
    // Phones only give an input the focus during a tap, so it has to be there before this function ends. The
    // keyboard itself stays away until there is a question.
    flushSync(() => setActive({ game: next, path }));
    window.scrollTo(0, 0);
    if (next.get().phase !== "results") input.current?.focus({ preventScroll: true });
    void next.start();
  }, [path]);

  const value = useMemo(() => ({ game, play, stop: () => setActive(null) }), [game, play]);

  return (
    <PlayContext value={value}>
      <MotionConfig reducedMotion={calm ? "always" : "user"}>
        <Stage />
        <Menu playing={game !== null} />
        <div className="page" data-away={game !== null} inert={game !== null}>{children}</div>
        {game && <GameScreen key={game.key} game={game} input={input} />}
        {scanlines && <div className="scanlines" aria-hidden="true" />}
      </MotionConfig>
    </PlayContext>
  );
}
