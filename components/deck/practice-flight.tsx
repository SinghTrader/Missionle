"use client";

import { motion, type MotionStyle } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Flight } from "@/components/flight/flight";
import { PixelPlanet } from "@/components/motion/pixel-planet";
import { practiceMission, type PracticeMission } from "@/lib/missions/mission";
import { practiceThemes, type PracticeThemeId } from "@/lib/missions/practice-themes";
import { SETTLE } from "@/lib/motion";

export function PracticeFlight() {
  const [mission, setMission] = useState<PracticeMission | null>(null);
  const [attempt, setAttempt] = useState(0);

  if (!mission) return <ThemePicker onPick={theme => setMission(practiceMission(theme))} />;

  const changeTheme = () => setMission(null);
  return (
    <Flight
      key={attempt}
      mission={mission}
      onChangeTheme={changeTheme}
      reportActions={
        <>
          <button type="button" className="button" onClick={() => setAttempt(attempt + 1)}>
            Fly again <span aria-hidden="true">↻</span>
          </button>
          <button type="button" className="outline change-theme" onClick={changeTheme}>
            <span aria-hidden="true">⇄</span> Change theme
          </button>
        </>
      }
    />
  );
}

function ThemePicker({ onPick }: { onPick: (theme: PracticeThemeId) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <section className="panel" aria-labelledby="practice-title">
      <div className="picker__header">
        <h2 id="practice-title" tabIndex={-1} ref={heading}>Practice flight</h2>
        <p>Choose a theme to launch a three-question flight.</p>
      </div>
      <div className="themes">
        {(Object.keys(practiceThemes) as PracticeThemeId[]).map((id, index) => {
          const { label, color, description } = practiceThemes[id];
          return (
            <motion.button
              key={id}
              type="button"
              className="theme"
              style={{ "--theme-accent": color } as MotionStyle}
              onClick={() => onPick(id)}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SETTLE, delay: index * 0.05 }}
            >
              <PixelPlanet className="theme__planet" color={color} detail={44} period={18} />
              <strong>{label}</strong>
              <span className="theme__description">{description}</span>
            </motion.button>
          );
        })}
      </div>
      <Link className="outline picker__daily" href="/play">Play today&apos;s mission</Link>
    </section>
  );
}
