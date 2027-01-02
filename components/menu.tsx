"use client";

import Link from "next/link";
import { useState } from "react";
import { useStats } from "@/lib/browser/logbook";
import { changeSetting, type Settings, useSettings } from "@/lib/browser/settings";
import { sound, unlockSound } from "@/lib/browser/sound";
import { HowToPlay } from "./how-to-play";
import { LogbookNumbers } from "./logbook";
import { NextMission } from "./next-mission";
import { Icon, type IconName } from "./ui/icon";
import { Modal } from "./ui/modal";

type Panel = "menu" | "help" | "logbook" | "settings";

const PAGES: { href: string; icon: IconName; name: string; about: string }[] = [
  { href: "/", icon: "rocket", name: "Today", about: "the daily mission" },
  { href: "/archive", icon: "archive", name: "Archive", about: "missions you missed" },
  { href: "/themes", icon: "themes", name: "Themes", about: "seven questions, one subject" },
  { href: "/unlimited", icon: "unlimited", name: "Unlimited", about: "a new mission every time" },
];

const PANELS: { panel: Panel; icon: IconName; name: string; about: string }[] = [
  { panel: "help", icon: "help", name: "How to play", about: "the rules in a minute" },
  { panel: "logbook", icon: "logbook", name: "Logbook", about: "your streak and scores" },
  { panel: "settings", icon: "settings", name: "Settings", about: "sound, screen and movement" },
];

const SWITCHES: { name: keyof Settings; title: string; about: string }[] = [
  { name: "sound", title: "Sound", about: "Engines, beeps and big bangs." },
  { name: "scanlines", title: "Scanlines", about: "Thin lines, like an old screen." },
  { name: "calm", title: "Calm flight", about: "No shaking and no long camera moves." },
  { name: "compare", title: "Compare with other crews", about: "Sends your daily answers, without your name, to see how others did." },
];

/** The buttons in the corners and everything behind them. */
export function Menu({ playing }: { playing: boolean }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const settings = useSettings();
  const stats = useStats();
  const open = (next: Panel) => { sound.click(); setPanel(next); };
  const close = () => setPanel(null);

  const toggle = (name: keyof Settings) => {
    changeSetting(name, !settings[name]);
    unlockSound();
    sound.click();
  };

  return (
    <>
      <nav className="corner corner--left" aria-label="Main menu" data-playing={playing}>
        <button className="square" type="button" aria-label="Menu" aria-haspopup="dialog" onClick={() => open("menu")}>
          <Icon name="menu" />
        </button>
      </nav>
      <div className="corner corner--right" data-playing={playing}>
        <button className="square" type="button" aria-label="Sound" aria-pressed={settings.sound} onClick={() => toggle("sound")}>
          <Icon name={settings.sound ? "sound" : "mute"} />
        </button>
        <button className="square corner__extra" type="button" aria-label="Settings" aria-haspopup="dialog" onClick={() => open("settings")}>
          <Icon name="settings" />
        </button>
      </div>

      <Modal title="Menu" open={panel === "menu"} onClose={close}>
        <div className="tiles">
          {PAGES.map(({ href, icon, name, about }) => (
            <Link className="tile" key={href} href={href} onClick={close}>
              <Icon name={icon} size={30} /><b>{name}</b><span>{about}</span>
            </Link>
          ))}
          {PANELS.map(({ panel: next, icon, name, about }) => (
            <button className="tile" key={next} type="button" onClick={() => open(next)}>
              <Icon name={icon} size={30} /><b>{name}</b><span>{about}</span>
            </button>
          ))}
          <Link className="tile" href="/privacy" onClick={close}>
            <Icon name="privacy" size={30} /><b>Privacy</b><span>what we save and why</span>
          </Link>
        </div>
      </Modal>

      <Modal title="How to play" open={panel === "help"} onClose={close}><HowToPlay /></Modal>

      <Modal title="Logbook" open={panel === "logbook"} onClose={close}>
        {stats && <LogbookNumbers stats={stats} />}
        <NextMission />
      </Modal>

      <Modal title="Settings" open={panel === "settings"} onClose={close}>
        <div className="switches">
          {SWITCHES.map(({ name, title, about }) => (
            <label key={name}>
              <span><b>{title}</b><small>{about}</small></span>
              <input type="checkbox" role="switch" checked={settings[name]} onChange={() => toggle(name)} />
            </label>
          ))}
        </div>
      </Modal>
    </>
  );
}
