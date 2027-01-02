"use client";

import { AnimatePresence, motion } from "motion/react";
import { type RefObject, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { Game } from "@/lib/browser/game";
import { openKeyboard } from "@/lib/browser/keyboard";
import { AnswerBar } from "./answer-bar";
import { FlyingAnswer } from "./flying-answer";
import { Hud } from "./hud";
import { PromptCard } from "./prompt-card";
import { Results } from "./results";
import { Reveal } from "./reveal";

const FADE = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };

export function GameScreen({ game, input }: { game: Game; input: RefObject<HTMLInputElement | null> }) {
  const state = useSyncExternalStore(game.subscribe, game.get, game.get);
  const { phase, index, rounds, prompts } = state;
  const prompt = prompts?.[index];
  const round = rounds[index];

  if (phase === "results") return <Results plan={game.plan} rounds={rounds} prompts={prompts} />;

  return (
    <main className="cockpit" data-phase={phase}>
      <h1 className="sr-only">Mission in progress</h1>
      <Hud plan={game.plan} distance={game.distance} rounds={rounds} index={index} phase={phase} />

      <AnimatePresence mode="wait">
        {(phase === "ready" || phase === "answer") && prompt && (
          <PromptCard
            key={index}
            prompt={prompt}
            count={phase === "ready" ? state.count : 0}
            onTap={() => openKeyboard(input.current)}
          />
        )}
        {phase === "reveal" && round && (
          <Reveal
            key={`reveal-${index}`}
            round={round}
            seed={`${prompt?.id}:${round.label}`}
            last={index === 6}
            // During this tap, or a phone does not open its keyboard for the next question.
            onNext={() => { flushSync(game.enter); openKeyboard(input.current); }}
          />
        )}
        {phase === "offline" && (
          <motion.div className="offline" key="offline" {...FADE}>
            <h2>No connection with mission control</h2>
            <p>The questions could not be loaded. Check your internet connection and try again.</p>
            <button className="launch launch--small" type="button" onClick={() => void game.start()}>Try again</button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === "climb" && round && (
          <FlyingAnswer key={`answer-${index}`} text={round.label} passed={state.passed} onReady={game.lift} />
        )}
      </AnimatePresence>

      {(phase === "ready" || phase === "answer") && <p className="upright">Turn your phone upright to answer</p>}
      <AnswerBar game={game} state={state} input={input} />
    </main>
  );
}
