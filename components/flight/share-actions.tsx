"use client";

import { useEffect, useRef, useState } from "react";
import { missionNumber } from "@/lib/missions/calendar";
import { formatDistance } from "@/lib/missions/engine";
import type { Mission } from "@/lib/missions/mission";
import type { Answer, Stop } from "@/lib/missions/types";
import { drawShareCard } from "@/lib/share-card";

interface ShareActionsProps {
  mission: Mission;
  trail: Answer[];
  path: Stop[];
}

function describe(mission: Mission) {
  if (mission.kind === "practice") {
    return {
      title: "Missionle Practice",
      jumps: "Three jumps complete",
      heading: "FLIGHT REPORT / PRACTICE",
      file: `missionle-practice-${mission.theme}.png`,
      link: "/practice",
    };
  }
  const number = missionNumber(mission.day);
  return {
    title: `Missionle #${number}`,
    jumps: "Five jumps complete",
    heading: `FLIGHT REPORT / MISSION ${number}`,
    file: `missionle-${number}.png`,
    link: "/",
  };
}

function resultText(mission: Mission, path: Stop[]): string {
  const { title, jumps, link } = describe(mission);
  const distance = formatDistance(path[path.length - 1].distance);
  return `${title} · ${distance} from Home Base\n${jumps}\n${new URL(link, window.location.origin)}`;
}

export function ShareActions({ mission, trail, path }: ShareActionsProps) {
  const [card, setCard] = useState<{ url: string; file: File; shareable: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("");
  const [manualText, setManualText] = useState("");
  const manualField = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let url = "";
    let cancelled = false;
    const { heading, file: name } = describe(mission);
    const seed = `${mission.seed}:${trail.map(answer => answer.id).join(":")}`;

    void drawShareCard({ heading, path, seed }).then(blob => {
      if (!blob || cancelled) return;
      url = URL.createObjectURL(blob);
      const file = new File([blob], name, { type: "image/png" });
      setCard({ url, file, shareable: Boolean(navigator.canShare?.({ files: [file] })) });
    });

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [mission, trail, path]);

  useEffect(() => { manualField.current?.select(); }, [manualText]);

  async function copy() {
    const text = resultText(mission, path);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setStatus("Flight Report copied.");
    } catch {
      setManualText(text);
      setStatus("Copy the selected Flight Report.");
    }
  }

  async function shareImage(file: File) {
    try {
      await navigator.share({ title: "Missionle Flight Report", text: resultText(mission, path), files: [file] });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("Download the PNG to share it yourself.");
    }
  }

  return (
    <>
      <div className="report__share">
        <button type="button" className="outline" onClick={copy}>{copied ? "Copied!" : "Copy result"}</button>
        {card?.shareable && (
          <button type="button" className="outline" onClick={() => shareImage(card.file)}>Share image</button>
        )}
        {card && <a className="button" href={card.url} download={card.file.name}>Download PNG</a>}
      </div>
      <p className="report__status" role="status">{status}</p>
      {manualText && (
        <textarea ref={manualField} rows={4} aria-label="Your shareable flight report" readOnly value={manualText} />
      )}
    </>
  );
}
