// flight-report.js — Maak dit bestand naast index.html.
// Flight Report verschijnt na alle vijf rondes op het scherm Mission complete.
// Copy flight report gebruikt de bestaande deelknop en deelt alleen scores.

"use strict";

(() => {
  const summary = document.getElementById("summary");
  const breakdown = document.getElementById("breakdown");
  const share = document.getElementById("share");

  if (!summary || !breakdown || typeof evaluate !== "function" || typeof displayGap !== "function") return;

  const report = document.createElement("section");
  report.className = "flight-report";
  report.setAttribute("aria-labelledby", "flight-report-title");
  report.hidden = true;
  summary.insertBefore(report, breakdown);

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function detailLine(list, label, value) {
    const line = node("div", "flight-report__detail-line");
    line.append(node("dt", "", label), node("dd", "", value));
    list.append(line);
  }

  function roundDetails(board, outcome, round) {
    const details = node("details", "flight-report__round");
    details.id = "flight-report-round-" + round;

    const title = node("summary", "flight-report__round-title");
    title.append(
      node("span", "", "Round " + round + " · " + board.topic.name),
      node("strong", "", outcome.points + " / 100")
    );

    const content = node("div", "flight-report__round-content");
    const prompt = node("p", "flight-report__prompt", board.prompt);
    const list = node("dl", "flight-report__details");

    detailLine(list, "Your pair", outcome.pair.map(card => card.label).join(" + "));
    detailLine(list, "Best pair", outcome.best.map(card => card.label).join(" + "));
    detailLine(list, "Your gap", displayGap(board, outcome.difference));
    detailLine(list, "Biggest gap", displayGap(board, outcome.maximum));
    detailLine(list, "Points missed", String(100 - outcome.points));

    content.append(prompt, list);
    details.append(title, content);

    return { details, title };
  }

  function roundWaypoint(board, outcome, round, target) {
    const button = node("button", "flight-report__waypoint");
    button.type = "button";
    button.setAttribute("aria-controls", target.details.id);
    button.setAttribute(
      "aria-label",
      "View round " + round + ", " + board.topic.name + ", " + outcome.points + " out of 100"
    );

    const score = node("strong", "flight-report__points", String(outcome.points));
    const track = node("span", "flight-report__bar");
    const label = node("span", "flight-report__topic", board.topic.name);

    track.style.setProperty("--round-fill", outcome.points + "%");
    track.setAttribute("aria-hidden", "true");
    button.append(score, track, label);

    button.addEventListener("click", () => {
      target.details.open = true;
      target.title.focus();
    });

    return button;
  }

  function renderReport() {
    if (summary.hidden || typeof boards === "undefined" || typeof results === "undefined") return;
    if (!boards.length || boards.length !== results.length) return;

    const rounds = boards.map((board, index) => {
      const outcome = evaluate(board, results[index]?.ids);
      return outcome ? { board, outcome, round: index + 1 } : null;
    });

    if (rounds.some(round => !round)) return;

    const heading = node("h4", "flight-report__heading", "Flight Report");
    heading.id = "flight-report-title";

    const hint = node("p", "flight-report__hint", "Select a waypoint to inspect that round.");
    const plot = node("ol", "flight-report__plot");
    const log = node("div", "flight-report__log");

    for (const { board, outcome, round } of rounds) {
      const target = roundDetails(board, outcome, round);
      const waypoint = node("li", "flight-report__stop");

      waypoint.append(roundWaypoint(board, outcome, round, target));
      plot.append(waypoint);
      log.append(target.details);
    }

    report.replaceChildren(heading, hint, plot, log);
    summary.classList.add("flight-report-ready");
    report.hidden = false;

    if (share && share.textContent === "Copy result") {
      share.textContent = "Copy flight report";
    }
  }

  new MutationObserver(renderReport).observe(breakdown, { childList: true });
  renderReport();
})();
