"use strict";

(function startMissionle() {
  if (document.readyState === "loading" && !document.getElementById("game")) {
    document.addEventListener("DOMContentLoaded", startMissionle, { once: true });
    return;
  }

  const $ = id => document.getElementById(id);
  const game = $("game");
  const mapView = $("map-view");
  if (!game || !mapView || game.classList.contains("missionle-initialized")) return;

  const dayMs = 86_400_000;
  const launch = Date.UTC(2026, 11, 4) / dayMs;
  const accessibleLaunch = Date.UTC(2026, 11, 31) / dayMs;
  const rounds = 5;
  const archiveDays = 7;
  const prefix = "missionle-route-v1:";
  const archivePrefix = "missionle-archive-v1:";
  const home = { x: 0, y: 0, label: "Home Base", jump: 0, distance: 0 };
  const number = new Intl.NumberFormat("en-US");
  const calendar = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const archiveDate = new Intl.DateTimeFormat("en-US", {
    weekday: "short", month: "short", day: "numeric", timeZone: "UTC"
  });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const format = value => number.format(Math.round(value)) + " LY";
  const list = text => text.split("|");
  const range = (start, end) => Array.from({ length: end - start + 1 }, (_, index) => start + index);

  function setHidden(element, hidden) {
    if (element) element.hidden = hidden;
  }

  function setText(element, text) {
    if (element) element.textContent = text;
  }

  function node(tag, label, className) {
    const element = document.createElement(tag);
    if (label !== undefined) element.textContent = label;
    if (className) element.className = className;
    return element;
  }

  function question(prompt, answers, aliases = {}) {
    return { prompt, answers: typeof answers === "string" ? list(answers) : answers, aliases };
  }

  const elements = list("Hydrogen|Helium|Lithium|Beryllium|Boron|Carbon|Nitrogen|Oxygen|Fluorine|Neon|Sodium|Magnesium|Aluminium|Silicon|Phosphorus|Sulfur|Chlorine|Argon|Potassium|Calcium|Scandium|Titanium|Vanadium|Chromium|Manganese|Iron|Cobalt|Nickel|Copper|Zinc|Gallium|Germanium|Arsenic|Selenium|Bromine|Krypton");
  const symbols = list("H|He|Li|Be|B|C|N|O|F|Ne|Na|Mg|Al|Si|P|S|Cl|Ar|K|Ca|Sc|Ti|V|Cr|Mn|Fe|Co|Ni|Cu|Zn|Ga|Ge|As|Se|Br|Kr");
  const elementAliases = Object.fromEntries(elements.map((name, i) => [name, [symbols[i]]]));
  elementAliases.Aluminium.push("Aluminum");
  elementAliases.Sulfur.push("Sulphur");

  const months = list("January|February|March|April|May|June|July|August|September|October|November|December");
  const monthAliases = Object.fromEntries(months.map(month => [month, [month.slice(0, 3)]]));
  monthAliases.September.push("Sept");
  const filmTitles = list("Driving Miss Daisy|Dances with Wolves|The Silence of the Lambs|Unforgiven|Schindler’s List|Forrest Gump|Braveheart|The English Patient|Titanic|Shakespeare in Love|American Beauty|Gladiator|A Beautiful Mind|Chicago|The Lord of the Rings: The Return of the King|Million Dollar Baby|Crash|The Departed|No Country for Old Men|Slumdog Millionaire|The Hurt Locker|The King’s Speech|The Artist|Argo|12 Years a Slave|Birdman|Spotlight|Moonlight|The Shape of Water|Green Book|Parasite|Nomadland|CODA|Everything Everywhere All at Once|Oppenheimer|Anora");

  const filmAliases = {
    "The Lord of the Rings: The Return of the King": [
      "The Return of the King", "Return of the King",
      "Lord of the Rings Return of the King", "LOTR Return of the King"
    ],
    Birdman: ["Birdman or The Unexpected Virtue of Ignorance"],
    "12 Years a Slave": ["Twelve Years a Slave"],
    "Everything Everywhere All at Once": ["EEAAO"]
  };
  const hostNames = {
    Germany: ["West Germany", "Federal Republic of Germany", "Deutschland"],
    "United States": ["USA", "US", "United States of America"],
    "South Africa": ["RSA"],
    "South Korea": ["Korea Republic", "Republic of Korea"]
  };
  const prime = value => value > 1 && range(2, Math.floor(Math.sqrt(value))).every(divisor => value % divisor);
  const numerical = (prompt, values) => question(prompt, values.map(String));
  const sources = {
    Geography: "https://unstats.un.org/unsd/methodology/m49/overview",
    Space: "https://science.nasa.gov/solar-system/",
    Chemistry: "https://periodic-table.rsc.org/",
    Film: "https://awardsdatabase.oscars.org/",
    History: "https://www.archives.gov/founding-docs/constitution-q-and-a",
    Football: "https://www.fifa.com/en/tournaments/mens/worldcup"
  };

  // Keep the original question bank and answer order for earlier missions.
  const pools = {
    Geography: [
      question("Name a sovereign country in South America.", "Brazil|Argentina|Chile|Peru|Colombia|Ecuador|Venezuela|Uruguay|Bolivia|Paraguay|Guyana|Suriname", {
        Brazil: ["Brasil"],
        Bolivia: ["Plurinational State of Bolivia"],
        Venezuela: ["Bolivarian Republic of Venezuela"]
      }),
      question("Name one of the five Nordic countries.", "Sweden|Norway|Denmark|Finland|Iceland"),
      question("Name one of the five oceans.", "Pacific|Atlantic|Indian|Arctic|Southern", {
        Pacific: ["Pacific Ocean", "the Pacific"], Atlantic: ["Atlantic Ocean", "the Atlantic"],
        Indian: ["Indian Ocean", "the Indian Ocean"], Arctic: ["Arctic Ocean", "the Arctic Ocean"],
        Southern: ["Southern Ocean", "Antarctic Ocean", "the Southern Ocean"]
      }),
      question("Name a country that is part of Great Britain.", "England|Scotland|Wales")
    ],
    Space: [
      question("Name one of the eight planets in our Solar System.", "Earth|Mars|Jupiter|Saturn|Venus|Mercury|Neptune|Uranus", { Earth: ["the Earth"] }),
      question("Name one of Jupiter’s four Galilean moons.", "Europa|Io|Ganymede|Callisto"),
      question("Name one of the four giant planets in our Solar System.", "Jupiter|Saturn|Neptune|Uranus"),
      question("Name a Solar System planet closer to the Sun than Jupiter.", "Earth|Mars|Venus|Mercury")
    ],
    Chemistry: [
      ...[[1, 10], [11, 20], [21, 28], [29, 36]].map(([first, last]) =>
        question("Name an element with atomic number " + first + "–" + last + " (inclusive).", elements.slice(first - 1, last), elementAliases)),
      question("Name a noble gas with an atomic number below 37.", "Neon|Helium|Argon|Krypton", elementAliases)
    ],
    Film: [
      ...[[1990, 1999], [2000, 2009], [2010, 2019], [2020, 2025]].map(([first, last]) =>
        question("Name a Best Picture winner at an Oscars ceremony from " + first + " to " + last + ".", filmTitles.slice(first - 1990, last - 1989), filmAliases))
    ],
    Football: [
      question("Name a nation that won the men's FIFA World Cup from 1930 through 2022.", "Brazil|Argentina|France|Germany|Italy|England|Spain|Uruguay", hostNames),
      question("Name a host country of the men's FIFA World Cup from 1990 through 2022.", "United States|France|Germany|Brazil|Japan|Italy|Russia|Qatar|South Korea|South Africa", hostNames),
      question("Name a host country of the men's FIFA World Cup from 1954 through 1986.", "England|Spain|Argentina|Chile|Mexico|Sweden|Germany|Switzerland", hostNames)
    ],
    History: [
      question("Name one of the thirteen U.S. states that ratified the Constitution by the end of 1790.", "New York|Virginia|Georgia|Massachusetts|Pennsylvania|New Jersey|North Carolina|South Carolina|Maryland|Connecticut|New Hampshire|Rhode Island|Delaware"),
      question("Name a U.S. state that joined the Union in the 1950s.", "Hawaii|Alaska"),
      question("Name a U.S. state whose name begins with 'New'.", "New York|New Jersey|New Mexico|New Hampshire"),
      question("Name a U.S. state whose name contains 'Dakota' or 'Carolina'.", "North Carolina|South Carolina|North Dakota|South Dakota")
    ],
    Calendar: [
      question("Name a month with 31 days.", "January|December|July|March|October|May|August", monthAliases),
      question("Name a month with 30 days.", "April|June|September|November", monthAliases),
      question("Name a day of the week with a name of six or fewer letters.", "Sunday|Monday|Friday"),
      question("Name a month in the second quarter of the calendar year.", "April|May|June", monthAliases)
    ],
    Numbers: [
      ...[[10, 30], [31, 60], [61, 90], [91, 120]].map(([first, last]) =>
        numerical("Type a prime number from " + first + " to " + last + " (inclusive).", range(first, last).filter(prime))),
      ...[[10, 45], [50, 85], [90, 125]].map(([first, last]) =>
        numerical("Type a multiple of 5 from " + first + " to " + last + " (inclusive).", range(first, last).filter(value => value % 5 === 0)))
    ],
    Games: [
      question("Name a type of piece in standard chess.", "King|Queen|Pawn|Knight|Bishop|Rook", { Rook: ["Castle"] }),
      question("Name a suit in a standard deck of playing cards.", "Hearts|Spades|Diamonds|Clubs", { Hearts: ["Heart"], Spades: ["Spade"], Diamonds: ["Diamond"], Clubs: ["Club"] }),
      question("Name one of the four chess pieces a pawn can promote to.", "Queen|Knight|Bishop|Rook", { Rook: ["Castle"] }),
      numerical("Type a possible total when you roll two standard six-sided dice.", [7, 6, 8, 5, 9, 4, 10, 3, 11, 2, 12])
    ],
    Technology: [
      question("Name one of the letter digits used in hexadecimal.", "A|B|C|D|E|F"),
      numerical("Type a three-digit binary number with no leading zeroes.", [100, 101, 110, 111]),
      question("Name one of the three colors in an RGB display.", "Red|Green|Blue")
    ]
  };

  const practiceThemes = {
    geography: {
      label: "Geography",
      questions: [
        ["Geography", question("What is the capital of France?", "Paris")],
        ["Geography", question("What is the largest country in South America by area?", "Brazil", { Brazil: ["Brasil"] })],
        ["Geography", question("Which country shares a land border with Germany?", "France|Austria|Netherlands|Switzerland|Poland|Denmark|Belgium|Czechia|Luxembourg", {
          Czechia: ["Czech Republic"], Netherlands: ["Holland"]
        })]
      ]
    },
    film: {
      label: "Film",
      questions: [
        ["Film", question("What kind of fish is Nemo in Finding Nemo?", "Clownfish")],
        ["Film", question("Who plays Harry Potter in the original film series?", "Daniel Radcliffe", { "Daniel Radcliffe": ["Radcliffe"] })],
        ["Film", question("Which actor stars as Peter Parker in a live-action Spider-Man film from 2002 through 2021?", "Tom Holland|Tobey Maguire|Andrew Garfield", {
          "Tom Holland": ["Holland"], "Tobey Maguire": ["Maguire"], "Andrew Garfield": ["Garfield"]
        })]
      ]
    },
    science: {
      label: "Science",
      questions: [
        ["Science", question("Which planet is nicknamed the Red Planet?", "Mars")],
        ["Science", question("What force pulls falling objects toward Earth?", "Gravity", {
          Gravity: ["Gravitation", "Gravitational force"]
        })],
        ["Science", question("Which gas is more abundant than argon in Earth's dry atmosphere?", "Oxygen|Nitrogen", {
          Oxygen: ["O2"], Nitrogen: ["N2"]
        })]
      ]
    },
    sports: {
      label: "Sports",
      questions: [
        ["Sports", question("What sport is played in the NBA?", "Basketball")],
        ["Sports", question("What surface are Wimbledon matches played on?", "Grass", {
          Grass: ["Grass court", "Grass courts", "Lawn"]
        })],
        ["Sports", question("Which country hosted a Summer Olympics from 2012 through 2024?", "France|United Kingdom|Japan|Brazil", {
          "United Kingdom": ["UK", "Great Britain", "Britain"], Brazil: ["Brasil"]
        })]
      ]
    },
    mixed: {
      label: "Mixed Trivia",
      questions: [
        ["Numbers", question("How many sides does a hexagon have?", ["6"], { "6": ["Six"] })],
        ["Music", question("Which band released the song 'Hey Jude'?", "The Beatles", { "The Beatles": ["Beatles"] })],
        ["Numbers", numerical("Which positive whole number, when squared, is greater than 10 and less than 50?", [4, 5, 6, 7])]
      ]
    }
  };

  // Use the easier bank from the 31 December 2026 UTC reset.
  const accessiblePools = {
    Geography: [
      pools.Geography[0], pools.Geography[1], pools.Geography[2],
      question("Name a country in the United Kingdom.", "England|Scotland|Wales|Northern Ireland")
    ],
    Space: [
      pools.Space[0],
      question("Which planet is closer to the Sun than Earth?", "Venus|Mercury"),
      question("Which planet is farther from the Sun than Saturn?", "Neptune|Uranus")
    ],
    Science: [
      question("Name a sense from the traditional five.", "Sight|Hearing|Smell|Taste|Touch", {
        Sight: ["Vision", "Seeing"], Hearing: ["Sound", "Listening"],
        Smell: ["Olfaction", "Smelling"], Taste: ["Tasting"], Touch: ["Feeling"]
      }),
      question("Which chemical element is found in water?", "Oxygen|Hydrogen", {
        Oxygen: ["O"], Hydrogen: ["H"]
      }),
      question("Name a basic state of matter.", "Solid|Liquid|Gas|Plasma")
    ],
    Film: [
      question("Name a film in the original Star Wars trilogy.", "A New Hope|The Empire Strikes Back|Return of the Jedi", {
        "A New Hope": ["Star Wars", "Episode IV", "Episode 4", "Star Wars Episode IV A New Hope"],
        "The Empire Strikes Back": ["Empire Strikes Back", "Episode V", "Episode 5", "Star Wars Episode V The Empire Strikes Back"],
        "Return of the Jedi": ["Episode VI", "Episode 6", "Star Wars Episode VI Return of the Jedi"]
      }),
      question("Name one of the four Shrek films released in cinemas from 2001 to 2010.", "Shrek|Shrek 2|Shrek the Third|Shrek Forever After", {
        "Shrek the Third": ["Shrek 3"],
        "Shrek Forever After": ["Shrek 4", "The Final Chapter", "Shrek The Final Chapter"]
      }),
      question("Name one of the first three Toy Story films.", "Toy Story|Toy Story 2|Toy Story 3", {
        "Toy Story": ["Toy Story 1", "Toy Story One"],
        "Toy Story 2": ["Toy Story Two"],
        "Toy Story 3": ["Toy Story Three"]
      })
    ],
    Sports: [
      question("Name a Grand Slam tennis tournament.", "Wimbledon|US Open|Australian Open|French Open", {
        "French Open": ["Roland Garros"], "US Open": ["United States Open"]
      }),
      question("Name a colour of the Olympic rings.", "Blue|Black|Red|Yellow|Green"),
      question("Name a stroke from a swimming medley.", "Freestyle|Breaststroke|Backstroke|Butterfly", {
        Freestyle: ["Front crawl", "Crawl"], Butterfly: ["Fly"]
      })
    ],
    Words: [
      question("Type one of the five standard vowel letters in English.", "A|E|I|O|U"),
      question("Type a letter between M and S in the English alphabet.", "N|O|P|Q|R"),
      question("Type a letter that appears before F in the English alphabet.", "A|B|C|D|E")
    ],
    Calendar: [
      pools.Calendar[0], pools.Calendar[1],
      question("Name a day of the weekend.", "Saturday|Sunday")
    ],
    Numbers: [
      numerical("Type a multiple of 5 between 10 and 35, inclusive.", [10, 15, 20, 25, 30, 35]),
      numerical("Type an even number between 2 and 12, inclusive.", [2, 4, 6, 8, 10, 12]),
      numerical("What total can you roll with two standard dice?", [7, 6, 8, 5, 9, 4, 10, 3, 11, 2, 12])
    ],
    Games: [pools.Games[0], pools.Games[1], pools.Games[2]],
    Colours: [
      question("Name a colour on a standard three-light traffic signal.", "Red|Green|Yellow", { Yellow: ["Amber", "Orange"] }),
      pools.Technology[2],
      question("Name a primary colour in the traditional painters’ colour wheel.", "Red|Blue|Yellow")
    ]
  };

  function normalize(value) {
    return String(value).normalize("NFKD").toLowerCase().replace(/&/g, " and ")
      .replace(/[^a-z0-9]/g, "");
  }

  function oneEditAway(input, candidate) {
    if (Math.abs(input.length - candidate.length) > 1 || input === candidate) return false;
    const first = [...input].findIndex((letter, index) => letter !== candidate[index]);
    if (first === -1) return candidate.length === input.length + 1;

    if (input.length === candidate.length) {
      return input.slice(first + 1) === candidate.slice(first + 1) ||
        (input[first] === candidate[first + 1] &&
         input[first + 1] === candidate[first] &&
         input.slice(first + 2) === candidate.slice(first + 2));
    }

    return input.length > candidate.length
      ? input.slice(first + 1) === candidate.slice(first)
      : input.slice(first) === candidate.slice(first + 1);
  }

  function findCorrection(input, lookups, minLength) {
    if (!/^[a-z]+$/.test(input) || input.length < minLength) return null;
    let match = null;

    for (const [candidate, answer] of lookups) {
      if (!/^[a-z]{4,}$/.test(candidate) || !oneEditAway(input, candidate)) continue;
      if (match && match.id !== answer.id) return null;
      match = answer;
    }

    return match;
  }

  function hash(value) {
    let code = 2166136261;
    for (const char of String(value)) code = Math.imul(code ^ char.charCodeAt(0), 16777619);
    return code >>> 0;
  }

  function makeDaily(value) {
    const recent = value >= accessibleLaunch;
    const bank = recent ? accessiblePools : pools;
    const cycle = Math.max(0, value - (recent ? accessibleLaunch : launch));
    const topics = Object.keys(bank);
    const bucket = Math.floor(cycle / 2);
    const start = (bucket * 3 + cycle % 2 * rounds) % topics.length;

    return Array.from({ length: rounds }, (_, index) => {
      const topic = topics[(start + index) % topics.length];
      const variants = bank[topic];
      const selected = variants[(bucket + topics.indexOf(topic)) % variants.length];
      return buildRound(selected, topic, value, sources[topic]);
    });
  }

  function buildRound(selected, topic, seed, source) {
    const answers = selected.answers.map((label, rank) => {
      const id = normalize(label);
      const tier = rank / Math.max(1, selected.answers.length - 1);
      const jump = 1050 + Math.round(tier * 1420 / 10) * 10;
      const bearing = -33 + hash(seed + ":" + topic + ":" + id) % 67;
      const angle = bearing * Math.PI / 180;
      return { label, id, jump, dx: Math.round(Math.cos(angle) * jump), dy: Math.round(Math.sin(angle) * jump) };
    });

    const lookups = new Map();
    for (const answer of answers) {
      for (const alias of [answer.label, ...(selected.aliases[answer.label] || [])]) {
        lookups.set(normalize(alias), answer);
        if (/^[A-Z]/.test(answer.label)) lookups.set(normalize("the " + alias), answer);
      }
    }

    return { ...selected, topic, answers, lookups, source };
  }

  function destination(from, answer) {
    const x = from.x + answer.dx;
    const y = from.y + answer.dy;
    return { x, y, label: answer.label, jump: Math.hypot(answer.dx, answer.dy), distance: Math.hypot(x, y) };
  }

  const memory = new Map();
  let storageAvailable = true;
  let day;
  let mission = [];
  let trail = [];
  let path = [home];
  let pending = false;
  let correction = null;
  let flight = null;
  let focusPoint = 0;
  let frame = 0;
  let cardUrl = "";
  let cardFile = null;
  let cardKey = "";
  let mode = "daily";
  let archiveListDay;
  let practiceTheme = "";
  let flightRun = 0;

  function readTrail(value, questions = makeDaily(value), storagePrefix = prefix) {
    const result = [];

    for (const [index, round] of questions.entries()) {
      const key = storagePrefix + value + ":" + index;
      let id = memory.get(key);

      if (!id) {
        try {
          id = localStorage.getItem(key);
        } catch {
          storageAvailable = false;
        }
      }

      const answer = round.answers.find(item => item.id === id);
      if (!answer) break;
      result.push(answer);
    }

    return result;
  }

  function readArchiveTrail(value, questions = makeDaily(value)) {
    const saved = readTrail(value, questions, archivePrefix);
    if (saved.length) return saved;
    const original = readTrail(value, questions);
    return original.length === rounds ? original : [];
  }

  function writeAnswer(value, index, answer, storagePrefix) {
    const key = storagePrefix + value + ":" + index;
    try {
      localStorage.setItem(key, answer.id);
    } catch {
      storageAvailable = false;
      memory.set(key, answer.id);
    }
  }

  function routeFrom(answers) {
    const route = [home];
    for (const answer of answers) route.push(destination(route.at(-1), answer));
    return route;
  }

  function edition(value = day) {
    return String(Math.max(0, value - launch) + 1).padStart(3, "0");
  }

  function currentDay() {
    return Math.floor(Date.now() / dayMs);
  }

  function tick() {
    const today = currentDay();
    if (mode === "archive" && !$("archive-picker").hidden && archiveListDay !== today) {
      renderArchive();
    }
    if (mode !== "daily") return;
    if (day !== today) startDay(today);

    const seconds = Math.max(0, Math.ceil(((today + 1) * dayMs - Date.now()) / 1000));
    const timer = $("timer");
    timer.dateTime = "PT" + seconds + "S";
    timer.textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
      .map(value => String(value).padStart(2, "0")).join(":");
  }

  function startDay(value, focus = false) {
    day = value;
    mission = makeDaily(value);
    pending = false;
    flight = null;
    trail = mode === "archive" ? readArchiveTrail(value, mission) : readTrail(value, mission);
    path = routeFrom(trail);
    focusPoint = path.length - 1;

    const title = mode === "archive" ? "Archive · Mission #" : "Mission #";
    setText($("edition"), title + edition() + " · " + calendar.format(value * dayMs));

    resetReport();
    render(focus);
    paintSky();
    fitMap();
    if ($("stats")?.open) renderStats();
  }

  function resetReport() {
    flightRun++;
    setText($("feedback"), "");
    setHidden($("share-text"), true);
    if (cardUrl) URL.revokeObjectURL(cardUrl);
    cardUrl = "";
    cardFile = null;
    cardKey = "";
    setText($("share-status"), "");
    setText($("share"), "Copy result");
    setHidden($("download-card"), true);
    setHidden($("share-image"), true);
  }

  function showPracticePicker() {
    pending = false;
    flight = null;
    clearCorrection();
    resetReport();
    game.hidden = true;
    setHidden($("practice-picker"), false);

    requestAnimationFrame(() => {
      if (mode === "practice" && !$("practice-picker").hidden) $("practice-title")?.focus();
    });
  }

  function startPractice(theme) {
    if (mode !== "practice" || !Object.prototype.hasOwnProperty.call(practiceThemes, theme)) return;
    const { label, questions } = practiceThemes[theme];

    practiceTheme = theme;
    mission = questions.map(([topic, selected], index) =>
      buildRound(selected, topic, "practice:" + theme + ":" + index));
    trail = [];
    path = [home];
    focusPoint = 0;
    flight = null;
    pending = false;

    setText($("edition"), "Practice · " + label);
    setHidden($("practice-picker"), true);
    game.hidden = false;
    resetReport();
    render(true);
    resizeMap();
    paintSky();
    fitMap();
  }

  function renderArchive() {
    archiveListDay = currentDay();
    const length = Math.min(archiveDays, Math.max(0, archiveListDay - launch));
    setHidden($("archive-empty"), length > 0);

    $("archive-list").replaceChildren(...Array.from({ length }, (_, index) => {
      const value = archiveListDay - index - 1;
      const saved = readArchiveTrail(value);
      const completed = saved.length === rounds;
      const status = completed ? "Completed" : saved.length ? "In progress" : "Unplayed";
      const action = completed ? "View report" : saved.length ? "Resume mission" : "Launch mission";
      const row = node("li", undefined, "archive-entry");
      row.setAttribute("data-status", completed ? "complete" : saved.length ? "active" : "new");

      const title = "Mission #" + edition(value);
      const identity = node("div");
      const date = node("time", archiveDate.format(value * dayMs), "archive-entry__date");
      date.dateTime = new Date(value * dayMs).toISOString().slice(0, 10);
      identity.append(date, node("span", title, "archive-entry__edition"));

      const progress = node("div", undefined, "archive-entry__status");
      progress.append(node("strong", status));
      if (completed) {
        progress.append(node("span", format(routeFrom(saved).at(-1).distance) + " from Home Base"));
      } else if (saved.length) {
        progress.append(node("span", saved.length + " of " + rounds + " jumps"));
      }

      const button = node("button", action, "archive-entry__action " +
        (completed ? "outline archive-action" : "button"));
      button.type = "button";
      button.setAttribute("aria-label", action + " for " + title);
      button.addEventListener("click", () => {
        if (mode !== "archive") return;
        const age = currentDay() - value;
        if (age < 1 || age > archiveDays || value < launch) {
          showArchive();
          return;
        }

        setHidden($("archive-picker"), true);
        game.hidden = false;
        startDay(value, true);
        resizeMap();
      });

      row.append(identity, progress, button);
      return row;
    }));
  }

  function showArchive() {
    pending = false;
    flight = null;
    clearCorrection();
    resetReport();
    game.hidden = true;
    setHidden($("archive-picker"), false);
    renderArchive();

    requestAnimationFrame(() => {
      if (mode === "archive" && !$("archive-picker").hidden) $("archive-title")?.focus();
    });
  }

  function syncPlayMode() {
    const url = new URL(location.href);
    const requested = url.searchParams.get("mode");
    const next = url.hash === "#play" && (requested === "practice" || requested === "archive")
      ? requested
      : "daily";

    document.body.classList.toggle("mission-daily", next === "daily");
    const chart = mapView.closest?.(".star-map");
    if (chart && next === "daily") chart.before($("question-panel"));
    else if (chart) chart.after($("question-panel"));

    if (next === mode) return;
    mode = next;
    const practice = mode === "practice";
    const archive = mode === "archive";

    setHidden($("daily-countdown") || $("timer")?.parentElement, mode !== "daily");
    setText($("play-title"), practice ? "Practice flight" : archive ? "Mission Archive" : "Today's mission");
    setHidden($("change-practice-theme"), !practice);
    setHidden($("practice-report-actions"), !practice);
    setHidden($("practice-retry"), !practice);
    setHidden($("archive-back"), !archive);
    setHidden($("archive-report-actions"), !archive);
    const shares = $("report-share") || $("share")?.closest?.(".route-share");
    setHidden(shares || $("share"), archive);
    setText($("report-status"), practice ? "Practice complete" : archive ? "Archive mission complete" : "Mission complete");
    setHidden($("archive-picker"), true);
    setHidden($("practice-picker"), true);

    if (practice) {
      showPracticePicker();
    } else if (archive) {
      showArchive();
    } else {
      url.searchParams.delete("mode");
      window.history.replaceState(window.history.state, "", url);
      practiceTheme = "";
      game.hidden = false;
      startDay(currentDay());
      tick();
      resizeMap();
    }
  }

  function installFlightControls() {
    const make = (tag, id, label, className) => {
      const element = node(tag, label, className);
      element.id = id;
      return element;
    };

    const link = (label, href, className) => {
      const element = node("a", label, className);
      element.href = href;
      return element;
    };

    const button = (id, label, className) => {
      const element = make("button", id, label, className);
      element.type = "button";
      element.hidden = true;
      return element;
    };

    if (!$("use-suggestion")) {
      $("feedback").after(button("use-suggestion", "Use this answer & launch", "route-text-button"));
    }

    if (!$("practice-picker")) {
      const picker = make("section", "practice-picker", undefined, "panel practice-picker");
      picker.setAttribute("aria-labelledby", "practice-title");
      picker.hidden = true;

      const header = node("div", undefined, "practice-picker__header");
      const title = make("h3", "practice-title", "Practice flight");
      title.tabIndex = -1;
      header.append(title, node("p", "Choose a theme to launch a three-question flight."));

      const form = make("form", "practice-form", undefined, "practice-themes");
      for (const [theme, { label }] of Object.entries(practiceThemes)) {
        const tile = node("button", label, "button practice-theme practice-theme--" + theme);
        tile.type = "submit";
        tile.value = theme;
        form.append(tile);
      }

      picker.append(header, form, link("Today's mission ↗", "./#play", "outline practice-picker__daily"));
      game.before(picker);
    }

    if (!$("change-practice-theme")) {
      $("question-title").before(button("change-practice-theme", "⇄ Change theme", "outline practice-change"));
    }

    if (!$("practice-report-actions") && !$("practice-retry")) {
      const actions = make("div", "practice-report-actions", undefined, "practice-report-actions");
      actions.hidden = true;
      const retry = button("practice-retry", "Fly again ↻", "button");
      const change = button("report-change-theme", "⇄ Change theme", "outline practice-change");
      retry.hidden = false;
      change.hidden = false;
      actions.append(retry, change);
      $("summary").append(actions);
    }

    if (!$("archive-picker")) {
      const picker = make("section", "archive-picker", undefined, "panel archive-picker");
      picker.setAttribute("aria-labelledby", "archive-title");
      picker.hidden = true;

      const header = node("div", undefined, "archive-header");
      const copy = node("div", undefined, "practice-picker__header");
      const title = make("h3", "archive-title", "Mission Archive");
      title.tabIndex = -1;
      copy.append(title, node("p", "Fly a mission from the past seven days."));
      header.append(copy, link("Today's mission ↗", "./#play", "outline archive-action"));

      const empty = make("p", "archive-empty", "Earlier missions will appear here after the next daily reset.");
      const list = make("ol", "archive-list", undefined, "archive-list");
      list.setAttribute("aria-label", "Previous missions");
      picker.append(header, empty, list);
      game.before(picker);
    }

    if (!$("archive-back")) {
      $("edition").after(button("archive-back", "← Mission archive", "outline archive-action archive-return"));
    }

    if (!$("archive-report-actions")) {
      const actions = make("div", "archive-report-actions", undefined, "archive-report-actions");
      actions.hidden = true;
      const back = button("archive-report-back", "← Back to archive", "button");
      back.hidden = false;
      actions.append(back, link("Today's mission ↗", "./#play", "outline archive-action"));
      $("summary").append(actions);
    }

    const intro = document.querySelector(".intro");
    const menu = intro?.querySelector(".how-link");
    if (menu) {
      for (const [name, label] of [["practice", "Practice flight ↗"], ["archive", "Mission archive ↗"]]) {
        const href = "./?mode=" + name + "#play";
        if (!intro.querySelector('a[href="' + href + '"]')) {
          menu.before(link(label, href, "how-link"));
        }
      }
    }
  }

  function installFallbackNavigation() {
    const body = document.body;
    const intro = document.querySelector(".intro");
    const play = $("play");
    if (body.classList.contains("mission-ready") || !intro || !play) return;

    const launchLink = node("a", "Launch mission ↗", "mission-launch");
    launchLink.href = "./#play";
    const launchGroup = node("div", undefined, "mission-launch-group");
    launchGroup.append(launchLink);
    intro.append(launchGroup);

    const toolbar = node("header", undefined, "mission-toolbar");
    const homeLink = node("a", "← Return to base", "mission-return");
    homeLink.href = "#home";
    const brand = node("div", "MISSIONLE", "mission-brand");
    const stats = node("button", "Flight stats", "mission-stats");
    stats.type = "button";
    stats.addEventListener("click", () => $("stats-open")?.click());
    toolbar.append(homeLink, brand, stats);
    play.before(toolbar);

    const sync = () => body.classList.toggle("mission-active", location.hash === "#play");
    body.classList.add("mission-ready");
    window.addEventListener("hashchange", sync);
    sync();
  }

  installFlightControls();

  $("practice-form")?.addEventListener("submit", event => {
    event.preventDefault();
    startPractice(event.submitter?.value || $("practice-theme")?.value);
  });
  $("change-practice-theme")?.addEventListener("click", showPracticePicker);
  $("report-change-theme")?.addEventListener("click", showPracticePicker);
  $("practice-retry")?.addEventListener("click", () => startPractice(practiceTheme));
  $("archive-back")?.addEventListener("click", showArchive);
  $("archive-report-back")?.addEventListener("click", showArchive);
  window.addEventListener("hashchange", syncPlayMode);

  function render(focus = false) {
    clearCorrection();
    const step = trail.length;
    const done = step === mission.length;

    $("rounds").replaceChildren(...Array.from({ length: mission.length }, (_, i) => {
      const dot = node("li", i < step ? "✓" : String(i + 1), i < step ? "round done" : "round");
      dot.setAttribute("aria-label", "Round " + (i + 1) + (i < step ? " completed" : ""));
      if (i === step) dot.setAttribute("aria-current", "step");
      return dot;
    }));

    setText($("home-distance"), format(path.at(-1).distance));
    setHidden($("summary"), !done);
    setHidden($("question-panel"), done);
    selectPoint(focusPoint);

    if (done) {
      renderReport();
      if (focus) $("summary-title")?.focus();
      return;
    }

    const question = mission[step];
    setText($("topic"), question.topic);
    setText($("question-number"), "Round " + (step + 1) + " / " + mission.length);
    setText($("question-title"), question.prompt);
    $("answer").value = "";
    $("answer").removeAttribute("aria-invalid");
    $("answer").disabled = false;
    $("submit").disabled = false;
    setHidden($("answer-hint"), mode !== "practice");
    if (focus) $("question-title").focus({ preventScroll: true });
  }

  function selectPoint(index) {
    focusPoint = Math.max(0, Math.min(index, path.length - 1));
    const point = path[focusPoint];
    setText($("map-status"), focusPoint
      ? point.label + " · " + format(point.distance) + " from Home Base"
      : "Home Base · 0 LY");
    queueMap();
  }

  $("answer-hint")?.addEventListener("click", () => {
    if (mode !== "practice" || game.hidden || pending || flight || trail.length >= mission.length) return;
    clearCorrection();

    const answer = mission[trail.length].answers[0].label;
    const hint = /^\d+$/.test(answer)
      ? "One valid answer is between " + Math.max(0, Number(answer) - 3) + " and " + (Number(answer) + 3) + "."
      : "One valid answer starts with “" + answer.slice(0, 1).toUpperCase() + "”.";

    setText($("feedback"), hint);
  });

  async function commit(value, index, answer, run) {
    const archive = mode === "archive";
    const storagePrefix = archive ? archivePrefix : prefix;

    const apply = () => {
      if (run !== flightRun || day !== value || (!archive && currentDay() !== value)) return [];
      const updated = archive ? readArchiveTrail(value, mission) : readTrail(value, mission);
      if (updated.length === index) {
        writeAnswer(value, index, answer, storagePrefix);
        updated.push(answer);
      }
      return updated;
    };

    if (!navigator.locks?.request) return apply();
    try {
      return await navigator.locks.request(storagePrefix + value, apply);
    } catch {
      return apply();
    }
  }

  function clearCorrection() {
    correction = null;
    setHidden($("use-suggestion"), true);
  }

  $("answer").addEventListener("input", () => {
    if (correction || $("answer").getAttribute("aria-invalid") === "true") {
      setText($("feedback"), "");
      $("answer").removeAttribute("aria-invalid");
    }
    clearCorrection();
  });

  $("use-suggestion")?.addEventListener("click", () => {
    tick();
    if (mode === "practice" && !game.hidden && correction && !pending && !flight) {
      return launchAnswer(correction);
    }
  });

  $("answer-form").addEventListener("submit", event => {
    event.preventDefault();
    tick();
    if (game.hidden || pending || flight || trail.length >= mission.length) return;

    clearCorrection();
    const round = mission[trail.length];
    const raw = $("answer").value.trim();
    const input = /^\d+$/.test(round.answers[0].id) && !/^[a-z]+$/i.test(raw)
      ? raw.normalize("NFKC")
      : normalize(raw);
    const exact = round.lookups.get(input);
    if (exact) return launchAnswer(exact);

    const similar = findCorrection(input, round.lookups, mode === "practice" ? 5 : 4);
    if (similar && mode !== "practice") return launchAnswer(similar, raw);

    $("answer").setAttribute("aria-invalid", "true");
    correction = similar;
    if (correction) {
      setText($("feedback"), "Did you mean “" + correction.label + "”?");
      setHidden($("use-suggestion"), false);
    } else {
      setText($("feedback"), "That answer does not match this question. Try another spelling or answer.");
    }
  });

  async function launchAnswer(answer, originalSpelling = "") {
    clearCorrection();
    $("answer").removeAttribute("aria-invalid");
    pending = true;
    $("answer").disabled = true;
    $("submit").disabled = true;
    setHidden($("answer-hint"), true);

    const value = day;
    const run = flightRun;
    const count = trail.length;
    const updated = mode === "practice" ? [...trail, answer] : await commit(value, count, answer, run);

    if (run !== flightRun) return;
    if (mode === "daily" && (day !== value || currentDay() !== value)) {
      tick();
      return;
    }

    pending = false;
    const next = routeFrom(updated);

    if (updated.length !== count + 1 || updated.at(-1)?.id !== answer.id) {
      trail = updated;
      path = next;
      focusPoint = path.length - 1;
      render(true);
      fitMap();
      setText($("feedback"), "This mission progress was updated in another tab.");
      return;
    }

    trail = updated;
    const target = next.at(-1);
    const correctionNote = originalSpelling ? "Accepted as “" + target.label + "”. " : "";
    if (originalSpelling) $("answer").value = answer.label;
    setText($("feedback"), correctionNote + "Launching toward " + target.label + "…");
    flight = { from: path.at(-1), target, next, correctionNote, start: performance.now(), progress: 0 };

    if (reducedMotion.matches || !mapWidth) {
      land();
      return;
    }

    beginFlightView(next);
    queueMap();
  }

  function land() {
    if (!flight) return;
    path = flight.next;
    const { target, correctionNote } = flight;
    flight = null;
    focusPoint = path.length - 1;
    setText($("feedback"), correctionNote + "Reached " + target.label + " after a " + format(target.jump) + " jump.");
    render(true);
    fitMap();
    if ($("stats")?.open) renderStats();
  }

  window.addEventListener("storage", event => {
    if (mode === "practice") return;
    const relevant = event.key === null || event.key.startsWith(prefix) ||
      (mode === "archive" && event.key.startsWith(archivePrefix));
    if (!relevant) return;

    if (mode === "archive" && !$("archive-picker").hidden) {
      renderArchive();
      return;
    }

    tick();
    if (flight || pending) return;

    const updated = mode === "archive" ? readArchiveTrail(day, mission) : readTrail(day, mission);
    if (updated.map(item => item.id).join(":") !== trail.map(item => item.id).join(":")) {
      trail = updated;
      path = routeFrom(trail);
      focusPoint = path.length - 1;
      render();
      fitMap();
    }

    if ($("stats")?.open) renderStats();
  });

  const sky = $("map-sky");
  const foreground = $("map-route");
  const bg = sky.getContext("2d");
  const map = foreground.getContext("2d");
  const palette = ["#80eed2", "#f7bd83", "#bc9af9", "#75d4ec", "#f396bb", "#a9e780"];
  const planetCache = new Map();
  let mapWidth = 0;
  let mapHeight = 0;
  let view = { x: 0, y: 0, scale: .1 };
  let autoFit = true;
  let flightView = null;
  let hitPoints = [];
  let drag = null;

  function rng(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function paintSky() {
    if (!bg || !mapWidth) return;

    const width = sky.width;
    const height = sky.height;
    const rand = rng(hash((mode === "practice" ? practiceTheme : day) + ":sky"));
    bg.fillStyle = "#0e1028";
    bg.fillRect(0, 0, width, height);

    if (mode === "daily") {
      const count = Math.min(115, Math.round(width * height / 350));
      for (let i = 0; i < count; i++) {
        const x = Math.floor(rand() * width);
        const y = Math.floor(rand() * height);
        bg.fillStyle = i % 9 === 0 ? "#a3a6c2" : "#505571";
        bg.fillRect(x, y, 1, 1);
      }
      return;
    }

    const hazes = [[.2, .28, 72, "112,51,178"], [.75, .48, 73, "93,54,151"], [.49, .81, 57, "23,104,121"]];
    for (const [x, y, radius, rgb] of hazes) {
      const area = radius * width / 440;
      const gradient = bg.createRadialGradient(x * width, y * height, 0, x * width, y * height, area);
      gradient.addColorStop(0, "rgba(" + rgb + ",.64)");
      gradient.addColorStop(1, "rgba(" + rgb + ",0)");
      bg.fillStyle = gradient;
      bg.fillRect(0, 0, width, height);
    }

    const stars = ["#5d568f", "#685d9d", "#8d7bb5", "#c5aee9", "#d8efe8"];
    for (let i = 0; i < 580; i++) {
      const x = Math.floor(rand() * width);
      const y = Math.floor(rand() * height);
      bg.fillStyle = stars[Math.floor(rand() * stars.length)];
      bg.fillRect(x, y, 1, 1);
      if (i % 43 === 0) {
        bg.fillRect(x, y - 2, 1, 5);
        bg.fillRect(x - 2, y, 5, 1);
      }
    }

    galaxy(bg, width * .17, height * .27, width * .10, -.58, rand);
    galaxy(bg, width * .68, height * .72, width * .066, -.45, rand);
    planetScene(bg, width * .86, height * .34, Math.max(9, width * .027), "#799de2", true);
    planetScene(bg, width * .98, height * 1.17, Math.max(42, width * .16), "#bc87e6", true);
  }

  function galaxy(ctx, x, y, radius, tilt, rand) {
    ctx.save();
    ctx.translate(x, y);
    const colors = ["#433473", "#6f4894", "#a46dac", "#ebb3bc", "#ffe4c5"];

    for (let i = 0; i < 390; i++) {
      const distance = Math.pow(rand(), 1.5);
      const angle = distance * 8 + Math.floor(rand() * 2) * Math.PI + rand() * .95;
      const localX = Math.cos(angle) * radius * distance;
      const localY = Math.sin(angle) * radius * distance * .38;
      const px = localX * Math.cos(tilt) - localY * Math.sin(tilt);
      const py = localX * Math.sin(tilt) + localY * Math.cos(tilt);
      ctx.fillStyle = colors[Math.min(4, Math.floor((1 - distance) * 4 + rand() * .9))];
      ctx.globalAlpha = .32 + (1 - distance) * .54;
      ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
    }

    ctx.restore();
  }

  function planetScene(ctx, x, y, radius, color, ring = false) {
    let sprite = planetCache.get(color);

    if (!sprite) {
      sprite = document.createElement("canvas");
      sprite.width = sprite.height = 30;
      const raster = sprite.getContext("2d");
      if (!raster) return;
      const rgb = color.slice(1).match(/../g).map(channel => parseInt(channel, 16));

      for (let row = 0; row < sprite.height; row++) {
        for (let col = 0; col < sprite.width; col++) {
          const dx = (col - 14.5) / 14.5;
          const dy = (row - 14.5) / 14.5;
          if (dx * dx + dy * dy > 1) continue;

          const shade = Math.round(Math.max(.23, Math.min(1.17, .78 - dx * .32 - dy * .29 +
            Math.sin(row * .67 + col * .12) * .14 + ((row + col) % 2) * .035)) * 8) / 8;

          raster.fillStyle = "rgb(" + rgb.map(value => Math.min(255, Math.round(value * shade))).join(",") + ")";
          raster.fillRect(col, row, 1, 1);
        }
      }

      planetCache.set(color, sprite);
    }

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, Math.round(x - radius), Math.round(y - radius), Math.round(radius * 2), Math.round(radius * 2));

    if (ring) {
      ctx.strokeStyle = color + "b0";
      ctx.lineWidth = Math.max(1, radius * .08);
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 1.44, radius * .39, -.36, 0, 2 * Math.PI);
      ctx.stroke();
    }

    ctx.restore();
  }

  function resizeMap() {
    const rect = mapView.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    if (!map || !bg || !width || !height || (width === mapWidth && height === mapHeight)) return;

    mapWidth = width;
    mapHeight = height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    foreground.width = Math.round(width * ratio);
    foreground.height = Math.round(height * ratio);
    map.setTransform(ratio, 0, 0, ratio, 0, 0);
    sky.width = Math.max(1, Math.ceil(width / 2));
    sky.height = Math.max(1, Math.ceil(height / 2));
    paintSky();
    fitMap();
  }

  function hiddenPoints() {
    if (trail.length >= mission.length) return [];
    const previous = flight?.target || path.at(-1);
    const options = mission[trail.length].answers;
    const indices = [0, Math.floor(options.length / 2), options.length - 1];
    return Array.from(new Set(indices), index => destination(previous, options[index]));
  }

  function fitTo(points) {
    const x = points.map(item => item.x);
    const y = points.map(item => item.y);
    const minX = Math.min(...x), maxX = Math.max(...x);
    const minY = Math.min(...y), maxY = Math.max(...y);
    const padding = mapWidth < 480 ? 100 : 156;

    return {
      x: (minX + maxX) / 2,
      y: (minY + maxY) / 2,
      scale: Math.min(Math.max(100, mapWidth - padding) / Math.max(2540, maxX - minX),
        Math.max(90, mapHeight - 108) / Math.max(1140, maxY - minY))
    };
  }

  function fitMap() {
    if (!mapWidth || !path.length) return;
    autoFit = true;
    const visible = flight?.next || path;
    view = fitTo([...visible, ...(flight ? [] : hiddenPoints())]);
    flightView = null;
    queueMap();
  }

  function beginFlightView(next) {
    autoFit = true;
    flightView = { start: { ...view }, end: fitTo([...next, ...hiddenPoints()]) };
  }

  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);

  function project(point, camera = view) {
    return {
      x: mapWidth / 2 + (point.x - camera.x) * camera.scale,
      y: mapHeight / 2 - (point.y - camera.y) * camera.scale
    };
  }

  function curve(from, to, t) {
    return {
      x: lerp(from.x, to.x, t),
      y: lerp(from.y, to.y, smooth(t)) - Math.sin(Math.PI * t) * (to.x - from.x) * .065
    };
  }

  function drawSegment(ctx, from, to, progress = 1) {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    const steps = Math.max(1, Math.ceil(progress * 28));

    for (let i = 1; i <= steps; i++) {
      const point = curve(from, to, progress * i / steps);
      ctx.lineTo(point.x, point.y);
    }

    ctx.stroke();
  }

  function pointLabel(ctx, point, label) {
    ctx.font = "700 10px monospace";
    ctx.textAlign = "center";
    const text = label.length > 25 ? label.slice(0, 24) + "…" : label;
    const box = Math.ceil(ctx.measureText(text).width) + 12;
    const x = Math.max(box / 2 + 5, Math.min(mapWidth - box / 2 - 5, point.x));
    ctx.fillStyle = "#12132be8";
    ctx.fillRect(x - box / 2, point.y + 23, box, 17);
    ctx.fillStyle = "#f3edff";
    ctx.fillText(text, x, point.y + 35);
  }

  function drawMap() {
    if (!mapWidth) return;
    map.clearRect(0, 0, mapWidth, mapHeight);

    const visible = path.map(point => project(point));
    hitPoints = visible;
    const previous = visible.at(-1);
    const hidden = flight ? [] : hiddenPoints().map(point => project(point));

    map.save();
    map.strokeStyle = "#a591d8a6";
    map.fillStyle = "#d9c9ff";
    map.lineWidth = 1;
    map.font = "700 13px monospace";
    map.textAlign = "center";
    map.setLineDash([3, 3]);

    for (const point of hidden) {
      map.beginPath();
      map.arc(point.x, point.y, 13, 0, 2 * Math.PI);
      map.stroke();
      map.fillText("?", point.x, point.y + 4);
    }

    map.strokeStyle = "#91f5d6";
    map.lineWidth = 2.4;
    map.setLineDash([7, 5]);
    for (let i = 1; i < visible.length; i++) drawSegment(map, visible[i - 1], visible[i]);

    let ship = previous;
    if (flight) {
      const endpoint = project(flight.target);
      drawSegment(map, previous, endpoint, flight.progress);
      ship = curve(previous, endpoint, flight.progress);
    }

    map.setLineDash([]);
    for (const [i, point] of visible.entries()) {
      if (i === focusPoint || i === visible.length - 1) {
        map.strokeStyle = i === focusPoint ? "#95f4dc" : "#bca5f2";
        map.lineWidth = 1.5;
        map.beginPath();
        map.arc(point.x, point.y, i ? 17 : 20, 0, 2 * Math.PI);
        map.stroke();
      }

      planetScene(map, point.x, point.y, i ? 13 : 16, palette[i % palette.length], i === 3);
      if (i === focusPoint || i === 0 || (mapWidth >= 660 && visible.length > 1)) {
        pointLabel(map, point, path[i].label);
      }
    }

    map.save();
    map.translate(Math.round(ship.x + 8), Math.round(ship.y - 20));
    map.scale(.8, .8);
    if (typeof window.missionleDrawScout === "function") window.missionleDrawScout(map, -17, -8);
    map.restore();
    map.restore();
  }

  function queueMap() {
    if (frame || !mapWidth) return;

    frame = requestAnimationFrame(now => {
      frame = 0;
      if (flight) {
        if (mode === "daily" && currentDay() !== day) {
          tick();
          return;
        }

        flight.progress = smooth(Math.min(1, Math.max(0, (now - flight.start) / 920)));

        if (autoFit && flightView) {
          view = {
            x: lerp(flightView.start.x, flightView.end.x, flight.progress),
            y: lerp(flightView.start.y, flightView.end.y, flight.progress),
            scale: lerp(flightView.start.scale, flightView.end.scale, flight.progress)
          };
        }

        if (flight.progress >= 1) land();
        else queueMap();
      }

      drawMap();
    });
  }

  function zoom(factor) {
    if (!mapWidth) return;
    autoFit = false;
    view.scale = Math.max(.016, Math.min(.95, view.scale * factor));
    queueMap();
  }

  $("zoom-in")?.addEventListener("click", () => zoom(1.25));
  $("zoom-out")?.addEventListener("click", () => zoom(.8));
  $("fit-map")?.addEventListener("click", fitMap);

  mapView.addEventListener("keydown", event => {
    if (event.target !== mapView) return;

    if (event.key === "+" || event.key === "=") zoom(1.25);
    else if (event.key === "-") zoom(.8);
    else if (event.key === "Home") fitMap();
    else {
      const shift = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
      if (!shift) return;
      autoFit = false;
      view.x += shift[0] * 38 / view.scale;
      view.y += shift[1] * 38 / view.scale;
      queueMap();
    }

    event.preventDefault();
  });

  foreground.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary) return;
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      cx: view.x, cy: view.y, moved: false
    };
    foreground.setPointerCapture(event.pointerId);
  });

  foreground.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    autoFit = false;
    view.x = drag.cx - dx / view.scale;
    view.y = drag.cy + dy / view.scale;
    queueMap();
  });

  foreground.addEventListener("pointerup", event => {
    if (!drag || drag.id !== event.pointerId) return;

    if (!drag.moved) {
      const rect = foreground.getBoundingClientRect();
      let nearest = 23;
      let selected = -1;

      hitPoints.forEach((point, index) => {
        const distance = Math.hypot(point.x - event.clientX + rect.left, point.y - event.clientY + rect.top);
        if (distance < nearest) {
          nearest = distance;
          selected = index;
        }
      });

      if (selected !== -1) selectPoint(selected);
    }

    drag = null;
  });

  foreground.addEventListener("pointercancel", () => { drag = null; });

  const analysisPanel = node("section", undefined, "flight-analysis");
  analysisPanel.setAttribute("aria-label", "Answer comparison");
  $("breakdown").after(analysisPanel);

  const analysisStyle = node("style", `
    .flight-analysis { margin-block: 18px; color: #f1e7ff; }
    .flight-analysis h4 { margin: 0 0 6px; color: #f1e7ff; }
    .flight-analysis > p { margin: 0 0 12px; color: #c9bddb; font-size: .86rem; }
    .flight-analysis details {
      margin-block: 8px; border: 1px solid #5e6085; background: #171a34;
    }
    .flight-analysis summary {
      padding: 11px 12px; cursor: pointer; color: #e4d4ff;
    }
    .flight-analysis__body { padding: 0 12px 12px; }
    .flight-analysis__body > p { margin: 0 0 10px; }
    .flight-analysis__groups {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 215px), 1fr)); gap: 8px;
    }
    .flight-analysis__group { min-width: 0; background: #1b203d; padding: 9px; }
    .flight-analysis__group h5 { margin: 0; color: #d7c3ff; font: 700 .77rem/1.35 var(--mono); }
    .flight-analysis__group ol { margin: 5px 0 0; padding: 0; list-style: none; }
    .flight-analysis__row {
      display: flex; justify-content: space-between; align-items: baseline; gap: 8px;
      padding: 6px 0; border-top: 1px solid #535478; font-size: .86rem;
    }
    .flight-analysis__row span { overflow-wrap: anywhere; min-width: 0; }
    .flight-analysis__row strong { color: #a0f4dc; white-space: nowrap; font-family: var(--mono); }
    .flight-analysis__group:last-child .flight-analysis__row strong { color: #d7c3ff; }
  `);
  analysisPanel.before(analysisStyle);

  function analysisRow(label, jump) {
    const row = node("li", undefined, "flight-analysis__row");
    row.append(node("span", label), node("strong", format(jump)));
    return row;
  }

  function analysisGroup(title, entries) {
    const group = node("section", undefined, "flight-analysis__group");
    const ranking = node("ol");
    ranking.append(...entries.map(entry => analysisRow(entry.label, entry.jump)));
    group.append(node("h5", title), ranking);
    return group;
  }

  function renderAnswerComparison() {
    analysisPanel.replaceChildren(
      node("h4", "Answer comparison"),
      node("p", "Review your answers and compare alternate jumps where available."),
      ...mission.map((round, index) => {
        const ranked = round.answers
          .map(answer => ({ ...answer, jump: Math.hypot(answer.dx, answer.dy) }))
          .sort((a, b) => b.jump - a.jump);

        const count = Math.min(3, Math.floor(ranked.length / 2));
        const details = node("details");
        details.open = index === 0;
        const body = node("div", undefined, "flight-analysis__body");
        const chosen = node("ul", undefined, "route-log");
        chosen.append(analysisRow("Your answer · " + path[index + 1].label, path[index + 1].jump));
        body.append(node("p", round.prompt), chosen);

        if (count) {
          const groups = node("div", undefined, "flight-analysis__groups");
          groups.append(
            analysisGroup("Best answers · longest jumps", ranked.slice(0, count)),
            analysisGroup("Lowest-scoring answers · shortest jumps", ranked.slice(-count).reverse())
          );
          body.append(groups);
        }

        details.append(node("summary", "Round " + (index + 1) + " · " + round.topic), body);
        return details;
      })
    );
  }

  function renderReport() {
    const final = path.at(-1);
    setText($("total"), format(final.distance));
    setText($("travelled"), format(path.slice(1).reduce((sum, point) => sum + point.jump, 0)));

    $("breakdown").replaceChildren(...path.slice(1).map((point, index) => {
      const row = node("li");
      const button = node("button", undefined, "route-log__stop");
      const label = node("span", (index + 1) + " · " + point.label);
      const jump = node("strong", format(point.jump));
      button.type = "button";
      button.append(label, jump);
      button.addEventListener("click", () => {
        fitMap();
        selectPoint(index + 1);
        mapView.focus();
      });
      row.append(button);

      if (mission[index].source) {
        const source = node("a", "Source", "route-log__source");
        source.href = mission[index].source;
        source.target = "_blank";
        source.rel = "noopener noreferrer";
        source.setAttribute("aria-label", "Source for " + mission[index].topic);
        row.append(source);
      }

      return row;
    }));

    renderAnswerComparison();
    if (mode !== "archive") prepareCard();
  }

  function resultText() {
    const url = new URL(location.href);
    url.search = "";
    url.hash = "";

    if (mode === "practice") {
      url.searchParams.set("mode", "practice");
      url.hash = "play";
    }

    const title = mode === "practice" ? "Missionle Practice" : "Missionle #" + edition();
    const completed = mode === "practice" ? "Three jumps complete" : "Five jumps complete";
    return title + " · " + format(path.at(-1).distance) + " from Home Base\n" +
      completed + (url.protocol.startsWith("http") ? "\n" + url.href : "");
  }

  $("share")?.addEventListener("click", async () => {
    if (mode === "archive" || path.length !== mission.length + 1) return;
    const run = flightRun;
    const text = resultText();

    try {
      await navigator.clipboard.writeText(text);
      if (flightRun !== run) return;
      setText($("share-status"), "Flight Report copied.");
      setText($("share"), "Copied!");
    } catch {
      if (flightRun !== run) return;
      const fallback = $("share-text");
      if (!fallback) return;
      fallback.value = text;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      setText($("share-status"), "Copy the selected Flight Report.");
    }
  });

  function prepareCard() {
    const download = $("download-card");
    if (!download) return;

    const routeId = trail.map(answer => answer.id).join(":");
    const key = flightRun + ":" + routeId;
    if (cardKey === key) return;

    cardKey = key;
    if (cardUrl) URL.revokeObjectURL(cardUrl);
    cardUrl = "";
    cardFile = null;
    download.hidden = true;
    setHidden($("share-image"), true);

    const canvas = node("canvas");
    canvas.width = canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx || !canvas.toBlob) return;

    ctx.fillStyle = "#101229";
    ctx.fillRect(0, 0, 1080, 1080);
    const rand = rng(hash((mode === "practice" ? practiceTheme : day) + ":" + routeId));
    ctx.fillStyle = "#8a74bb";
    for (let i = 0; i < 245; i++) {
      const x = Math.floor(rand() * 1080);
      const y = Math.floor(rand() * 1080);
      ctx.fillRect(x, y, 2, 2);
    }

    ctx.lineWidth = 3;
    ctx.strokeStyle = "#8572b8";
    ctx.strokeRect(56, 56, 968, 968);
    ctx.textAlign = "left";

    function text(value, x, y, size, color) {
      ctx.font = "700 " + size + "px monospace";
      ctx.fillStyle = color;
      ctx.fillText(value, x, y, 880);
    }

    text("MISSIONLE", 94, 151, 44, "#9af4d9");
    text(mode === "practice" ? "FLIGHT REPORT / PRACTICE" : "FLIGHT REPORT / MISSION " + edition(), 94, 237, 31, "#cfbaff");
    text(format(path.at(-1).distance), 92, 381, 100, "#f5eeff");
    text("FROM HOME BASE", 95, 445, 27, "#d0bff0");

    const startX = Math.min(...path.map(point => point.x));
    const endX = Math.max(...path.map(point => point.x));
    const startY = Math.min(...path.map(point => point.y));
    const endY = Math.max(...path.map(point => point.y));
    const scale = Math.min(780 / Math.max(1, endX - startX), 250 / Math.max(1, endY - startY));
    const marks = path.map(point => ({
      x: 540 + (point.x - (startX + endX) / 2) * scale,
      y: 680 - (point.y - (startY + endY) / 2) * scale
    }));

    ctx.lineWidth = 5;
    ctx.strokeStyle = "#8cf0d9";
    ctx.setLineDash([12, 8]);
    for (let i = 1; i < marks.length; i++) drawSegment(ctx, marks[i - 1], marks[i]);
    ctx.setLineDash([]);

    for (const [index, point] of marks.entries()) {
      planetScene(ctx, point.x, point.y, 13, palette[index], index === 3);
    }

    text("Play at " + (location.hostname || "missionle.app"), 94, 952, 31, "#9af4d9");

    canvas.toBlob(blob => {
      if (!blob || cardKey !== key || $("summary").hidden || mode === "archive") return;

      const filename = "missionle-" + (mode === "practice" ? "practice-" + practiceTheme : edition()) + ".png";
      cardUrl = URL.createObjectURL(blob);
      download.href = cardUrl;
      download.download = filename;
      download.hidden = false;

      if (typeof File === "function") cardFile = new File([blob], filename, { type: "image/png" });
      setHidden($("share-image"), !(cardFile && navigator.share && navigator.canShare?.({ files: [cardFile] })));
    }, "image/png");
  }

  $("share-image")?.addEventListener("click", async () => {
    if (mode === "archive" || !cardFile || $("summary").hidden) return;
    const run = flightRun;

    try {
      await navigator.share({ title: "Missionle Flight Report", text: resultText(), files: [cardFile] });
    } catch (error) {
      if (run === flightRun && error?.name !== "AbortError") {
        setText($("share-status"), "Download the PNG to share it yourself.");
      }
    }
  });

  function renderStats() {
    const today = currentDay();
    const days = new Set();

    function collect(key) {
      if (!key?.startsWith(prefix)) return;
      const value = Number(key.slice(prefix.length).split(":")[0]);
      if (Number.isInteger(value) && value <= today) days.add(value);
    }

    try {
      for (let i = 0; i < localStorage.length; i++) collect(localStorage.key(i));
    } catch {
      storageAvailable = false;
    }

    for (const key of memory.keys()) collect(key);

    const completed = new Map();
    for (const value of [...days].sort((a, b) => a - b)) {
      const record = readTrail(value);
      if (record.length === rounds) completed.set(value, routeFrom(record).at(-1).distance);
    }

    let best = 0;
    let previous = -Infinity;
    let streak = 0;
    let longest = 0;
    for (const [value, distance] of completed) {
      streak = value === previous + 1 ? streak + 1 : 1;
      longest = Math.max(longest, streak);
      previous = value;
      best = Math.max(best, distance);
    }

    const metrics = [
      ["Missions completed", completed.size],
      ["Best distance", completed.size ? format(best) : "—"],
      ["Current streak", previous >= today - 1 ? streak : 0],
      ["Longest streak", longest]
    ];

    $("numbers")?.replaceChildren(...metrics.map(([label, amount]) => {
      const container = node("div");
      container.append(node("dt", label), node("dd", amount));
      return container;
    }));

    $("history")?.replaceChildren(...Array.from({ length: 7 }, (_, i) => {
      const value = today - i;
      const item = node("li");
      item.append(
        node("span", calendar.format(value * dayMs)),
        node("strong", completed.has(value) ? format(completed.get(value)) : "—")
      );
      return item;
    }));

    setText($("storage-note"), storageAvailable
      ? "Your flight history is stored in this browser."
      : "Browser storage is unavailable or full. New progress may be lost when you reload.");
  }

  $("stats-open")?.addEventListener("click", () => {
    tick();
    renderStats();
    const dialog = $("stats");
    if (dialog && !dialog.open) dialog.showModal();
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });

  if (typeof ResizeObserver === "function") {
    new ResizeObserver(resizeMap).observe(mapView);
  } else {
    window.addEventListener("resize", resizeMap);
  }

  window.addEventListener("hashchange", () => requestAnimationFrame(resizeMap));

  installFallbackNavigation();
  tick();
  game.hidden = false;
  syncPlayMode();
  resizeMap();
  window.setInterval(tick, 1000);
  game.classList.add("missionle-initialized");
  setHidden($("game-load-status"), true);
})();
