// share-card.js — Maak dit bestand naast index.html.
// Na de vijfde ronde verschijnt een vierkante scorekaart met het missienummer,
// de totaalscore en de vijf rondescores. Antwoorden staan buiten de kaart.
// Spelers kunnen de afbeelding downloaden of via het deelmenu versturen.

"use strict";

(() => {
  const summary = document.getElementById("summary");
  const breakdown = document.getElementById("breakdown");
  const shareStatus = document.getElementById("share-status");

  if (!summary || !breakdown || !shareStatus || typeof edition !== "function") return;

  function make(tag, className, label) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (label) element.textContent = label;
    return element;
  }

  const panel = make("section", "score-card");
  panel.hidden = true;
  panel.setAttribute("aria-labelledby", "score-card-title");

  const heading = make("h4", "", "Share your score");
  heading.id = "score-card-title";

  const preview = make("details", "score-card__preview");
  const image = make("img", "score-card__image");
  image.width = 1080;
  image.height = 1080;
  preview.append(make("summary", "", "Preview score card"), image);

  const buttons = make("div", "score-card__actions");

  const nativeShare = make("button", "button", "Share image");
  nativeShare.type = "button";
  nativeShare.hidden = true;

  const download = make("a", "outline", "Download PNG");
  download.hidden = true;

  buttons.append(nativeShare, download);

  const status = make("p", "muted score-card__status");
  status.setAttribute("role", "status");

  panel.append(heading, preview, buttons, status);
  shareStatus.before(panel);

  const ink = {
    background: "#0f1026",
    frame: "#6d5aa8",
    paper: "#f5efff",
    mint: "#9df4d7",
    violet: "#bca9ff",
    quiet: "#b1a9cf"
  };

  function drawCard(mission, points, hostname) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1080;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    function rect(x, y, width, height, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width, height);
    }

    function text(value, x, y, size, color, weight = 700, maxWidth = 920) {
      ctx.fillStyle = color;
      ctx.font = weight + " " + size + "px monospace";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(value, x, y, maxWidth);
    }

    rect(0, 0, 1080, 1080, ink.background);

    for (let i = 0; i < 92; i++) {
      const x = (137 * i + 71) % 1080;
      const y = (293 * i + 121) % 1080;
      const size = i % 9 === 0 ? 4 : 2;
      rect(x, y, size, size, "#655a91");
    }

    rect(50, 50, 980, 980, ink.frame);
    rect(55, 55, 970, 970, "#17182e");

    rect(85, 106, 52, 8, ink.mint);
    rect(107, 84, 8, 52, ink.mint);
    rect(98, 97, 26, 26, ink.mint);
    rect(118, 118, 7, 7, ink.violet);

    const total = points.reduce((sum, score) => sum + score, 0);

    text("MISSIONLE", 156, 127, 40, ink.paper, 800);
    text("FLIGHT REPORT  /  MISSION " + mission, 88, 241, 32, ink.violet);
    text(String(total), 82, 454, 202, ink.mint, 800);
    text("/ " + (points.length * 100), 495, 453, 51, ink.quiet);
    rect(88, 500, 904, 3, "#494168");
    text("ROUND SCORES", 88, 565, 28, ink.violet);

    const columnWidth = 904 / points.length;

    points.forEach((score, index) => {
      const x = Math.round(88 + columnWidth * index);
      const width = Math.round(columnWidth - 14);
      const barWidth = width - 34;

      rect(x, 605, width, 245, "#22233e");
      text(String(index + 1).padStart(2, "0"), x + 17, 648, 27, ink.quiet);
      text(String(score), x + 17, 727, 49, ink.paper, 800, barWidth);
      rect(x + 17, 781, barWidth, 8, "#4c4765");

      if (score > 0) {
        rect(x + 17, 781, Math.round(barWidth * score / 100), 8, ink.mint);
      }
    });

    text(hostname, 88, 958, 33, ink.mint);

    return canvas;
  }

  let pendingKey = "";
  let card = null;

  function prepare() {
    if (summary.hidden || typeof results === "undefined" || typeof ROUND_COUNT === "undefined") return;

    if (
      results.length !== ROUND_COUNT ||
      !results.every(item => Number.isInteger(item?.points) && item.points >= 0 && item.points <= 100)
    ) return;

    const points = results.map(item => item.points);
    const mission = String(edition()).padStart(3, "0");
    const key = mission + ":" + points.join(",");

    if (key === pendingKey) return;

    if (card) URL.revokeObjectURL(card.imageUrl);

    pendingKey = key;
    card = null;
    panel.hidden = false;
    preview.hidden = true;
    preview.open = false;
    download.hidden = true;
    nativeShare.hidden = true;
    status.textContent = "Creating score card…";

    const url = new URL(location.href);
    url.search = "";
    url.hash = "";

    const canvas = drawCard(mission, points, url.hostname || "missionle.app");

    if (!canvas || typeof canvas.toBlob !== "function") {
      status.textContent = "The image is unavailable. You can still copy your result.";
      return;
    }

    canvas.toBlob(blob => {
      if (pendingKey !== key) return;

      if (!blob) {
        status.textContent = "The image is unavailable. You can still copy your result.";
        return;
      }

      const filename = "missionle-" + mission + ".png";
      const file = typeof File === "function"
        ? new File([blob], filename, { type: "image/png" })
        : null;

      const imageUrl = URL.createObjectURL(blob);
      const total = points.reduce((sum, score) => sum + score, 0);
      const text = "Missionle #" + mission + " · " + total + "/" + (ROUND_COUNT * 100);

      card = { file, imageUrl, text, url: url.href };

      image.src = imageUrl;
      image.alt = text + ". Round scores: " + points.join(", ") + ".";

      download.href = imageUrl;
      download.download = filename;

      preview.hidden = false;
      download.hidden = false;
      nativeShare.hidden = !(
        file &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      );

      status.textContent = "";
    }, "image/png");
  }

  nativeShare.addEventListener("click", async () => {
    const current = card;
    if (!current?.file) return;

    status.textContent = "";

    try {
      await navigator.share({
        title: "Missionle Flight Report",
        text: current.text + "\n" + current.url,
        files: [current.file]
      });
    } catch (error) {
      if (card === current && error?.name !== "AbortError") {
        status.textContent = "Sharing is unavailable. Download the PNG to share it yourself.";
      }
    }
  });

  new MutationObserver(prepare).observe(breakdown, { childList: true });
  prepare();
})();
