"use client";

import { AnimatePresence, motion } from "motion/react";
import { type RefObject, useEffect, useRef } from "react";
import type { Game, GameState } from "@/lib/browser/game";
import { SECONDS_PER_PROMPT } from "@/lib/game/mission";

/** The round clock and the bar under the input. Both are written to directly, every frame. */
function useClock(running: boolean, deadline: number) {
  const box = useRef<HTMLFormElement>(null);
  const digits = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const show = (left: number) => {
      const seconds = String(Math.ceil(left));
      if (digits.current && digits.current.textContent !== seconds) digits.current.textContent = seconds;
      box.current?.style.setProperty("--left", String(left / SECONDS_PER_PROMPT));
      box.current?.toggleAttribute("data-hurry", running && left <= 5);
    };
    if (!running) {
      show(SECONDS_PER_PROMPT);
      return;
    }
    const tick = () => {
      show(Math.min(SECONDS_PER_PROMPT, Math.max(0, (deadline - Date.now()) / 1000)));
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [running, deadline]);

  return { box, digits };
}

interface AnswerBarProps { game: Game; state: GameState; input: RefObject<HTMLInputElement | null> }

/**
 * Stays on the page for the whole mission, also when it is not visible. That lets the Enter key do the next
 * thing wherever the player is, and a phone open its keyboard without another tap.
 */
export function AnswerBar({ game, state, input }: AnswerBarProps) {
  const { phase, typed, note, suggestion, deadline } = state;
  const { box, digits } = useClock(phase === "answer", deadline);
  const shown = phase === "ready" || phase === "answer";

  // Android needs this to open its keyboard; an iPhone only looks at the input mode.
  useEffect(() => { if (shown) input.current?.focus({ preventScroll: true }); }, [shown, input]);

  return (
    <form
      className="answer"
      ref={box}
      data-shown={shown}
      data-waiting={phase === "ready"}
      onSubmit={event => { event.preventDefault(); game.enter(); }}
    >
      <AnimatePresence mode="wait">
        {note && (
          <motion.p
            className="answer__note"
            key={note.id}
            role="status"
            data-good={suggestion !== null}
            initial={{ opacity: 0, x: 0, y: 8 }}
            animate={suggestion ? { opacity: 1, y: 0 } : { opacity: 1, y: 0, x: [0, -9, 8, -5, 3, 0] }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={{ duration: 0.34 }}
          >
            {note.text}
          </motion.p>
        )}
      </AnimatePresence>
      <div className="answer__row">
        <div className="radar" aria-hidden="true"><span ref={digits}>{SECONDS_PER_PROMPT}</span></div>
        <div className="answer__field">
          <input
            ref={input}
            className="answer__input"
            value={typed}
            onChange={event => game.type(event.target.value)}
            placeholder={phase === "ready" ? "get ready…" : "your answer…"}
            aria-label="Your answer"
            tabIndex={shown ? 0 : -1}
            maxLength={60}
            // The keyboard of a phone is only there while there is something to type.
            inputMode={shown ? "text" : "none"}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            data-1p-ignore
            data-lpignore="true"
          />
          <div className="answer__time" aria-hidden="true"><i /></div>
        </div>
        <button
          className="launch launch--small"
          type="submit"
          tabIndex={shown ? 0 : -1}
          // Without this, a tap would close the keyboard of a phone.
          onPointerDown={event => event.preventDefault()}
        >
          Launch
        </button>
      </div>
    </form>
  );
}
