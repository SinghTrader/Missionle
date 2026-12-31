"use client";

import { useSyncExternalStore } from "react";
import { currentDay, secondsUntilReset } from "../missions/calendar";

function subscribe(listener: () => void): () => void {
  const timer = window.setInterval(listener, 1000);
  document.addEventListener("visibilitychange", listener);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", listener);
  };
}

const unknown = () => null;

/** Today's UTC day. It is null in the prerendered page, which cannot know when it is opened. */
export const useToday = () => useSyncExternalStore<number | null>(subscribe, currentDay, unknown);

export const useSecondsUntilReset = () =>
  useSyncExternalStore<number | null>(subscribe, secondsUntilReset, unknown);
