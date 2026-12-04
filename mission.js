// mission.js — Vervang het volledige bestand.
// Launch mission opent direct het speelscherm op #play.
// Return to base en Escape brengen je terug naar de homepage.

"use strict";

(() => {
  const page = document.body;
  const intro = document.querySelector(".intro");
  const lead = intro?.querySelector(".lead");
  const play = document.getElementById("play");
  const rounds = document.getElementById("rounds");
  const stats = document.getElementById("stats");
  const statsButton = document.getElementById("stats-open");

  if (!lead || !play || !rounds || page.classList.contains("mission-ready")) return;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  const launch = element("a", "mission-launch", "Launch mission");
  launch.href = "#play";

  const arrow = element("span", "mission-launch-arrow", "↗");
  arrow.setAttribute("aria-hidden", "true");
  launch.append(arrow);

  const launchGroup = element("div", "mission-launch-group");
  launchGroup.append(launch);

  const scenes = element("canvas", "mission-sky");
  scenes.setAttribute("aria-hidden", "true");
  page.prepend(scenes);

  const header = element("header", "mission-toolbar");

  const home = element("a", "mission-return", "← Return to base");
  home.href = "#home";

  const brand = element("div", "mission-brand", "MISSIONLE");
  brand.append(element("span", "mission-brand-sub", "Flight deck"));

  const statsLink = element("button", "mission-stats", "Flight stats");
  statsLink.type = "button";
  if (statsButton) {
    statsLink.addEventListener("click", () => statsButton.click());
  } else {
    statsLink.hidden = true;
  }

  header.append(home, brand, statsLink);
  play.before(header);

  const flight = element("figure", "mission-flight");
  const caption = element("figcaption", "mission-flight-caption");
  const progress = element("strong", "", "0 / 5 complete");
  caption.append(element("span", "", "Flight path"), progress);

  const route = element("div", "mission-route");
  route.setAttribute("aria-hidden", "true");

  const routeNodes = Array.from({ length: 5 }, (_, i) =>
    element("span", "mission-waypoint", String(i + 1)));

  route.append(...routeNodes);
  flight.append(caption, route);
  play.prepend(flight);

  function syncFlight() {
    const buttons = Array.from(rounds.children);
    const count = buttons.filter(button => button.classList.contains("done")).length;

    progress.textContent = count + " / " + routeNodes.length + " complete";
    route.style.setProperty("--flight-progress", String(count / routeNodes.length));

    routeNodes.forEach((point, index) => {
      const button = buttons[index];
      const done = Boolean(button?.classList.contains("done"));

      point.classList.toggle("mission-waypoint-done", done);
      point.classList.toggle("mission-waypoint-active", button?.getAttribute("aria-current") === "step");
      point.textContent = done ? "✓" : String(index + 1);
    });
  }

  new MutationObserver(syncFlight).observe(rounds, { childList: true });
  syncFlight();

  let active = false;
  let frame = 0;
  let savedScroll = 0;

  function setMission(next) {
    if (next === active) return;

    if (next) savedScroll = window.scrollY;
    active = next;
    page.classList.toggle("mission-active", active);
    if (active) queueScene();

    requestAnimationFrame(() => {
      if (next !== active) return;

      if (active) {
        window.scrollTo(0, 0);

        const summary = document.getElementById("summary");
        const target = summary && !summary.hidden
          ? document.getElementById("summary-title")
          : document.getElementById("question-title");

        if (target?.textContent.trim()) {
          target.focus({ preventScroll: true });
        } else {
          play.focus({ preventScroll: true });
        }
      } else {
        window.scrollTo(0, savedScroll);
        launch.focus({ preventScroll: true });
      }
    });
  }

  function syncRoute() {
    setMission(location.hash === "#play");
  }

  function navigate(next) {
    setMission(next);

    const hash = next ? "#play" : "#home";
    if (location.hash !== hash) location.hash = hash;
  }

  function handleLink(event, next) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    navigate(next);
  }

  launch.addEventListener("click", event => handleLink(event, true));
  home.addEventListener("click", event => handleLink(event, false));

  for (const link of document.querySelectorAll('a[href="#play"]')) {
    link.addEventListener("click", event => handleLink(event, true));
  }

  window.addEventListener("hashchange", syncRoute);

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !active || stats?.open || event.defaultPrevented) return;

    event.preventDefault();
    navigate(false);
  });

  window.addEventListener("resize", queueScene, { passive: true });

  function queueScene() {
    if (!active || frame) return;

    frame = requestAnimationFrame(() => {
      frame = 0;
      if (active) paintScene();
    });
  }

  function paintScene() {
    const area = scenes.getBoundingClientRect();
    const scale = Math.max(2, Math.ceil(area.width / 670));
    const width = Math.max(1, Math.ceil(area.width / scale));
    const height = Math.max(1, Math.ceil(area.height / scale));

    scenes.width = width;
    scenes.height = height;

    const canvas = scenes.getContext("2d");
    if (!canvas) return;

    canvas.imageSmoothingEnabled = false;

    const night = canvas.createLinearGradient(0, 0, 0, height);
    night.addColorStop(0, "#0b1030");
    night.addColorStop(.58, "#221846");
    night.addColorStop(1, "#100d29");

    canvas.fillStyle = night;
    canvas.fillRect(0, 0, width, height);

    let state = 0x7e35b294;

    function random() {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    }

    const stars = ["#6e75ad", "#a9bbe3", "#dcc7fa", "#f7e6bf"];
    const starCount = Math.min(540, Math.round(width * height / 290));

    for (let i = 0; i < starCount; i++) {
      const x = Math.floor(random() * width);
      const y = Math.floor(random() * height);
      const size = random() > .96 ? 2 : 1;

      canvas.fillStyle = stars[Math.floor(random() * stars.length)];
      canvas.fillRect(x, y, size, size);

      if (size === 2) {
        canvas.fillRect(x - 2, y, 1, 1);
        canvas.fillRect(x + 3, y, 1, 1);
        canvas.fillRect(x, y - 2, 1, 1);
        canvas.fillRect(x, y + 3, 1, 1);
      }
    }

    drawPlanet(canvas, width, height);

    if (width > 250) {
      drawScout(canvas, Math.floor(width * .065), Math.floor(height * .61));
    }
  }

  function drawPlanet(canvas, width, height) {
    const radius = Math.max(72, Math.floor(Math.min(width, height) * .54));
    const cx = Math.floor(width * .88);
    const cy = Math.floor(height + radius * .44);
    const bands = ["#18183a", "#25204b", "#3c285a", "#523465", "#724771", "#a05b7a", "#d7828b", "#f4b39b"];

    for (let y = Math.max(0, cy - radius); y < height; y++) {
      const dy = (y - cy) / radius;
      const edge = Math.floor(radius * Math.sqrt(1 - dy * dy));
      const left = Math.max(0, cx - edge);
      const right = Math.min(width, cx + edge);

      for (let x = left; x < right; x++) {
        const dx = (x - cx) / radius;
        const edgeLight = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
        const texture = Math.sin(x / 14 + y / 4) + Math.cos(x / 9 - y / 8);
        const dither = ((x + y) & 1) * .55;
        const shade = Math.max(
          0,
          Math.min(7, Math.floor(7.5 - edgeLight * 11 + texture + dither + dx * 1.7))
        );

        canvas.fillStyle = bands[shade];
        canvas.fillRect(x, y, 1, 1);
      }
    }
  }

  function drawScout(canvas, left, top) {
    const ship = [
      ".............A....",
      "............AAA...",
      "..........BBBAAB..",
      "....B....BBCCAA.B.",
      "...BB..BBCDDDBBBB.",
      "..BBBBBCDDDDDBB...",
      "BBBBCDDDDABBB.....",
      "BBBBBBAAABB.......",
      "..B..BBB.H........",
      ".....H.H..........",
      "....H............."
    ];

    const palette = {
      A: "#e5f7f5",
      B: "#887fce",
      C: "#73ddc6",
      D: "#354573",
      H: "#ffb575"
    };

    ship.forEach((row, y) => {
      [...row].forEach((pixel, x) => {
        if (pixel === ".") return;
        canvas.fillStyle = palette[pixel];
        canvas.fillRect(left + x * 2, top + y * 2, 2, 2);
      });
    });
  }

  lead.after(launchGroup);
  page.classList.add("mission-ready");
  syncRoute();
})();
