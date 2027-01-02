"use client";

import { useSyncExternalStore } from "react";
import { readJson, write } from "./storage";

export interface Settings {
  sound: boolean;
  scanlines: boolean;
  /** Less movement, also when the device does not ask for it. */
  calm: boolean;
  /** Sends the answers of a finished daily mission, to compare them with other players. */
  compare: boolean;
}

const KEY = "missionle-settings-v1";
const DEFAULTS: Settings = { sound: true, scanlines: true, calm: false, compare: true };

let settings: Settings | null = null;
const listeners = new Set<() => void>();

export function getSettings(): Settings {
  if (settings) return settings;
  const saved = (readJson(KEY) ?? {}) as Partial<Settings>;
  settings = { ...DEFAULTS };
  for (const name of Object.keys(DEFAULTS) as (keyof Settings)[]) {
    if (typeof saved[name] === "boolean") settings[name] = saved[name];
  }
  return settings;
}

export function changeSetting(name: keyof Settings, value: boolean) {
  settings = { ...getSettings(), [name]: value };
  write(KEY, JSON.stringify(settings));
  for (const listener of listeners) listener();
}

export function onSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useSettings = () => useSyncExternalStore(onSettings, getSettings, () => DEFAULTS);
