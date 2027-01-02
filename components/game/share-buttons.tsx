"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { sound } from "@/lib/browser/sound";
import { type Plan, type Round, shareText } from "@/lib/game/mission";
import { Icon } from "../ui/icon";

const never = () => () => {};

export function ShareButtons({ plan, rounds }: { plan: Plan; rounds: Round[] }) {
  const [copied, setCopied] = useState<"no" | "yes" | "failed">("no");
  const canShare = useSyncExternalStore(never, () => "share" in navigator, () => false);
  const text = shareText(plan, rounds);

  useEffect(() => {
    if (copied !== "yes") return;
    const timer = window.setTimeout(() => setCopied("no"), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    sound.click();
    try {
      await navigator.clipboard.writeText(text);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  };

  const share = async () => {
    sound.click();
    try {
      await navigator.share({ text });
    } catch {
      // Closing the share sheet is not a problem.
    }
  };

  return (
    <>
      <div className="share">
        <button className="launch" type="button" onClick={() => void copy()} data-done={copied === "yes"}>
          <Icon name="copy" size={20} /> {copied === "yes" ? "Copied!" : "Copy result"}
        </button>
        {canShare && (
          <button className="launch launch--quiet" type="button" onClick={() => void share()}>
            <Icon name="share" size={20} /> Share…
          </button>
        )}
      </div>
      <p className="sr-only" role="status">{copied === "yes" && "Result copied"}</p>
      {copied === "failed" && (
        <label className="share__manual">
          Your browser does not allow copying. Select the text and copy it yourself:
          <textarea readOnly rows={6} value={text} onFocus={event => event.target.select()} />
        </label>
      )}
    </>
  );
}
