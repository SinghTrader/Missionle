"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Sends links from before the game had its own pages, like "/?mode=practice#play", to the right one. */
export function LegacyLinks() {
  const router = useRouter();

  useEffect(() => {
    if (window.location.hash !== "#play") return;
    const mode = new URLSearchParams(window.location.search).get("mode");
    router.replace(mode === "practice" || mode === "archive" ? `/${mode}` : "/play");
  }, [router]);

  return null;
}
