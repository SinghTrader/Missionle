"use client";

import { AnimatePresence, motion } from "motion/react";
import { type Prompt, THEMES } from "@/lib/game/types";
import { Icon } from "../ui/icon";

interface PromptCardProps { prompt: Prompt; count: number; onTap: () => void }

export function PromptCard({ prompt, count, onTap }: PromptCardProps) {
  return (
    <motion.section
      className="prompt"
      initial={{ opacity: 0, y: -46, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -26, transition: { duration: 0.16 } }}
      transition={{ type: "spring", visualDuration: 0.38, bounce: 0.3 }}
    >
      {/* Without the first handler a tap would close the keyboard of a phone before it opens it. */}
      <div className="prompt__card frame" data-solid onMouseDown={event => event.preventDefault()} onClick={onTap}>
        <p className="prompt__theme">{THEMES.find(theme => theme.id === prompt.theme)?.name}</p>
        <h2 className="prompt__text" aria-live="polite">{prompt.text}</h2>
        <p className="prompt__hint" aria-hidden="true"><Icon name="up" size={16} /> rarer answers fly further <Icon name="up" size={16} /></p>
      </div>
      <AnimatePresence>
        {count > 0 && (
          <motion.p
            className="prompt__count"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.2, transition: { duration: 0.18 } }}
          >
            the clock starts in{" "}
            <motion.b key={count} initial={{ scale: 1.9 }} animate={{ scale: 1 }} transition={{ duration: 0.25 }}>{count}</motion.b>
          </motion.p>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
