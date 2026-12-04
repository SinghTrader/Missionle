// interface.js — Wordt geladen na game.js.
"use strict";

(() => {
  if (typeof buildDay !== "function") return;

  const get = id => document.getElementById(id);
  const rounds = get("rounds");
  const question = get("question-panel");
  const options = get("options");

  const colors = {
    Geography: "#9ce3d6",
    Words: "#d6bbff",
    Football: "#b9ed91",
    Food: "#f6b6a4",
    Numbers: "#b8c5ff",
    History: "#ffcb91",
    Chemistry: "#f7b7da",
    Technology: "#a7e4ff",
    Film: "#ffb5a3",
    Space: "#cab1ff",
    Calendar: "#c5e1a6"
  };

  function make(tag, className) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    return element;
  }

  function updateGap(board, answer) {
    const result = evaluate(board, answer.ids);
    if (!result) return;

    const value = board.measure.read;
    const valid = board.cards
      .filter(board.valid)
      .sort((a, b) => value(a) - value(b) || a.id - b.id);

    const [low, high] = result.best;
    const position = card => (value(card) - value(low)) / result.maximum * 100;
    const [start, end] = result.pair.map(position).sort((a, b) => a - b);
    const scale = get("gap-scale");
    const detail = get("gap-detail");
    const marks = new Map();

    scale.style.setProperty("--start", start + "%");
    scale.style.setProperty("--span", (end - start) + "%");
    scale.replaceChildren();
    get("gap-low").textContent = low.label;
    get("gap-high").textContent = high.label;

    const labels = valid.map(card => {
      const reading = value(card);

      if (!marks.has(reading)) {
        const mark = make("span", "gap-mark");
        mark.style.setProperty("--position", position(card) + "%");
        scale.append(mark);
        marks.set(reading, mark);
      }

      const mark = marks.get(reading);
      const picked = answer.ids.includes(card.id);
      if (picked) mark.classList.add("is-picked");

      const chip = make("button", picked ? "gap-chip is-picked" : "gap-chip");
      chip.type = "button";
      chip.textContent = card.label;
      chip.setAttribute("aria-label", card.label + (picked ? ", your answer" : ""));
      chip.setAttribute("aria-pressed", "false");

      chip.addEventListener("click", () => {
        for (const other of labels) {
          other.setAttribute("aria-pressed", String(chip === other));
        }

        for (const dot of marks.values()) {
          dot.classList.toggle("is-active", dot === mark);
        }

        let description = displayGap(board, reading);
        if (board.measure === yearGap) description = String(reading);
        if (board.measure.labelOnly) {
          description = displayGap(board, reading - value(low)) + " from " + low.label;
        }

        detail.textContent = card.label + " · " + description;
      });

      return chip;
    });

    get("gap-labels").replaceChildren(...labels);
    detail.textContent = "Select an answer to see its position.";
    get("gap-map").hidden = false;
  }

  function refresh() {
    if (!boards.length) return;

    const completed = results.filter(Boolean);
    const points = completed.reduce((sum, entry) => sum + entry.points, 0);
    get("running-points").textContent = points + " / " + (ROUND_COUNT * 100);
    get("running-score").hidden = false;

    const entry = results[index];
    const board = boards[index];
    question.style.setProperty("--topic-ink", colors[board.topic.name] || "#e5f38d");

    get("choice-guide").hidden = Boolean(entry);
    get("shortcut").hidden = Boolean(entry);
    options.hidden = Boolean(entry);

    Array.from(options.children).forEach((option, i) => {
      option.dataset.key = String(i + 1);
      option.setAttribute("aria-keyshortcuts", String(i + 1));
    });

    if (showingSummary) {
      Array.from(get("breakdown").children).forEach((line, i) => {
        line.style.setProperty("--round-points", results[i].points + "%");
      });
      return;
    }

    if (entry) {
      updateGap(board, entry);
    } else {
      get("gap-map").hidden = true;
    }
  }

  // The game rebuilds the round navigation whenever it renders a new state.
  const observer = new MutationObserver(refresh);
  observer.observe(rounds, { childList: true });
  refresh();

  // Shortcuts work only while focus is inside the active question.
  question.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || results[index]) return;
    if (!/^[1-8]$/.test(event.key)) return;

    const option = options.children[Number(event.key) - 1];
    if (!option || option.disabled) return;

    event.preventDefault();
    option.click();
  });

  for (const link of document.querySelectorAll('a[href="#play"]')) {
    link.addEventListener("click", () => {
      if (!get("summary").hidden) {
        get("summary-title").focus({ preventScroll: true });
      } else if (!question.hidden) {
        get("question-title").focus({ preventScroll: true });
      }
    });
  }
})();
