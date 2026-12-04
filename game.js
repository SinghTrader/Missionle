// game.js — Missionle
// Gebruikt jouw index.html het ingebouwde spel? Vervang dan alleen de inhoud
// van het script dat begint met const DAY. Laad de spelcode één keer.

"use strict";

const DAY = 86_400_000;
// Keep the launch date, topic order, rows and rules stable once published.
const LAUNCH = Date.UTC(2026, 11, 4) / DAY;
const ROUND_COUNT = 5;
// Keep this key so saved scores and streaks carry over to Missionle.
const PREFIX = "paradox-five-v1:";

const number = new Intl.NumberFormat("en-US");
const date = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", timeZone: "UTC"
});
const weekday = new Intl.DateTimeFormat("en-US", {
  weekday: "short", timeZone: "UTC"
});

const $ = id => document.getElementById(id);
const alphabet = label => label.toUpperCase().replace(/[^A-Z]/g, "");
const letters = card => alphabet(card.label).length;
const vowels = card => (alphabet(card.label).match(/[AEIOU]/g) || []).length;
const initial = card => alphabet(card.label).charCodeAt(0) - 64;
const entries = (list, fields = {}) => list.split("|").map(label => ({ label, ...fields }));
const table = (list, convert) => list.split("|").map(row => convert(...row.split(",")));
const series = (length, map) => Array.from({ length }, (_, index) => map(index));
const metric = (label, read, unit = "") => ({ label, read, unit });
const rule = (prompt, valid, measure) => ({ prompt, valid, measure });

const nameLength = metric("the number of letters", letters, "letters");
const vowelCount = metric("the number of vowels", vowels, "vowels");
const initialRank = metric("alphabet position of the first letter", initial, "places");
const wordNote = "Count A–Z letters only. Vowels are A, E, I, O and U.";
const yearGap = metric("year", card => card.year, "years");

const geography = [
  ...entries("France|Spain|Norway|Poland|Germany|Italy|Portugal|Sweden|Austria|Switzerland|Netherlands|Ireland", { region: "Europe" }),
  ...entries("China|Japan|India|Nepal|Thailand|Vietnam|Indonesia|Malaysia|Mongolia|Singapore|Philippines|Cambodia", { region: "Asia" }),
  ...entries("Ghana|Kenya|Egypt|Morocco|Nigeria|Uganda|Tanzania|Botswana|Madagascar|Mozambique|Mauritania|Senegal", { region: "Africa" }),
  ...entries("Canada|Mexico|Brazil|Chile|Peru|Argentina|Colombia|Uruguay|Paraguay|Venezuela|Guatemala|Costa Rica", { region: "the Americas" })
];

const words = entries(
  "ocean|earth|apple|anchor|echo|understand|island|umbrella|orange|astronomy|elephant|eagle|airplane|iceberg|" +
  "music|book|bridge|sand|castle|window|morning|light|thunder|mountain|butterfly|puzzle|galaxy|waterfall|" +
  "sunshine|moonlight|treasure|rhythm|crystal|dragonfly|glow|grape|strong|glacier|gold|night|rain|river|" +
  "candle|cloud|whisper|forest|riverbank|green|dream|spring|stream|sea|sound|stone"
);

const finals = table(
  "1930,4,2|1934,2,1|1938,4,2|1954,3,2|1958,5,2|1962,3,1|1966,4,2|1970,4,1|1974,2,1|1978,3,1|" +
  "1982,3,1|1986,3,2|1990,1,0|1994,0,0|1998,3,0|2002,2,0|2006,1,1|2010,1,0|2014,1,0|2018,4,2|2022,3,3",
  (year, a, b) => ({ label: year, year: +year, goals: +a + +b, both: +b > 0 })
);
const finalGoals = metric("total goals scored in the match", card => card.goals, "goals");

const food = [
  ...entries("Apple|Banana|Cantaloupe|Cherry|Grape|Grapefruit|Kiwi|Mango|Papaya|Pineapple|Plum|Strawberry|Watermelon|Apricot|Tangerine|Pomegranate", { group: "fruits" }),
  ...entries("Artichoke|Asparagus|Beetroot|Broccoli|Cabbage|Carrot|Cauliflower|Celery|Leek|Onion|Parsnip|Potato|Radish|Spinach|Turnip|Sweet potato", { group: "vegetables" }),
  ...entries("Basil|Chives|Cilantro|Dill|Mint|Oregano|Parsley|Rosemary|Sage|Tarragon|Thyme|Marjoram", { group: "herbs" })
];

const integers = series(72, i => ({ label: String(i + 10), n: i + 10 }));
const integer = metric("numerical value", card => card.n);
const digitSum = metric("the sum of the digits", card =>
  [...card.label].reduce((sum, digit) => sum + Number(digit), 0));

const states = table(
  "Delaware,1787|Pennsylvania,1787|New Jersey,1787|Georgia,1788|Connecticut,1788|Massachusetts,1788|" +
  "Maryland,1788|South Carolina,1788|New Hampshire,1788|Virginia,1788|New York,1788|North Carolina,1789|" +
  "Rhode Island,1790|Vermont,1791|Kentucky,1792|Tennessee,1796|Ohio,1803|Louisiana,1812|Indiana,1816|" +
  "Mississippi,1817|Illinois,1818|Alabama,1819|Maine,1820|Missouri,1821|Arkansas,1836|Michigan,1837|" +
  "Florida,1845|Texas,1845|Iowa,1846|Wisconsin,1848|California,1850|Minnesota,1858|Oregon,1859|" +
  "Kansas,1861|West Virginia,1863|Nevada,1864|Nebraska,1867|Colorado,1876|North Dakota,1889|" +
  "South Dakota,1889|Montana,1889|Washington,1889|Idaho,1890|Wyoming,1890|Utah,1896|Oklahoma,1907|" +
  "New Mexico,1912|Arizona,1912|Alaska,1959|Hawaii,1959",
  (label, year) => ({ label, year: +year })
);

const elements = entries(
  "H|He|Li|Be|B|C|N|O|F|Ne|Na|Mg|Al|Si|P|S|Cl|Ar|K|Ca|Sc|Ti|V|Cr|Mn|Fe|Co|Ni|Cu|Zn|Ga|Ge|As|Se|Br|Kr"
).map((card, index) => ({ ...card, atomic: index + 1 }));
const atomic = metric("atomic number", card => card.atomic);

const binaries = series(56, i => ({ label: (i + 8).toString(2), n: i + 8 }));
const ones = card => (card.label.match(/1/g) || []).length;

const film = entries(
  "Driving Miss Daisy|Dances with Wolves|The Silence of the Lambs|Unforgiven|Schindler’s List|" +
  "Forrest Gump|Braveheart|The English Patient|Titanic|Shakespeare in Love|American Beauty|Gladiator|" +
  "A Beautiful Mind|Chicago|The Lord of the Rings: The Return of the King|Million Dollar Baby|Crash|" +
  "The Departed|No Country for Old Men|Slumdog Millionaire|The Hurt Locker|The King’s Speech|" +
  "The Artist|Argo|12 Years a Slave|Birdman|Spotlight|Moonlight|The Shape of Water|Green Book|" +
  "Parasite|Nomadland|CODA|Everything Everywhere All at Once|Oppenheimer|Anora"
).map((card, index) => ({ ...card, year: 1990 + index }));

const moons = table(
  "Moon,Earth,1737.4|Phobos,Mars,11.08|Deimos,Mars,6.2|Io,Jupiter,1821.49|Europa,Jupiter,1560.8|" +
  "Ganymede,Jupiter,2631.2|Callisto,Jupiter,2410.3|Amalthea,Jupiter,83.5|Thebe,Jupiter,49.3|" +
  "Adrastea,Jupiter,8.2|Metis,Jupiter,21.5|Himalia,Jupiter,85|Mimas,Saturn,198.2|Enceladus,Saturn,252.1|" +
  "Tethys,Saturn,531.1|Dione,Saturn,561.4|Rhea,Saturn,763.5|Hyperion,Saturn,135|Iapetus,Saturn,734.3|" +
  "Phoebe,Saturn,106.5|Janus,Saturn,89.2|Epimetheus,Saturn,58.2|Ariel,Uranus,578.9|Umbriel,Uranus,584.7|" +
  "Titania,Uranus,788.9|Oberon,Uranus,761.4|Miranda,Uranus,235.8|Triton,Neptune,1352.6|Nereid,Neptune,170|" +
  "Naiad,Neptune,29|Thalassa,Neptune,40|Despina,Neptune,74|Galatea,Neptune,79|Larissa,Neptune,96|Proteus,Neptune,208",
  (label, planet, radius) => ({ label, planet, radius: +radius })
);
const radiusGap = metric("mean radius", card => card.radius, "km");

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const calendar = [1999, 2000, 2001, 2004, 2024, 2025].flatMap(year => months.map((month, i) => {
  const start = Date.UTC(year, i, 1) / DAY;
  return {
    label: month + " " + year,
    start,
    month: i,
    days: Date.UTC(year, i + 1, 1) / DAY - start,
    year
  };
}));
const startGap = {
  ...metric("calendar time between month starts", card => card.start, "days"),
  labelOnly: true
};

const topics = [
  {
    name: "Geography", rows: geography, note: wordNote,
    source: "https://digitallibrary.un.org/record/4082085",
    rules: ["Europe", "Asia", "Africa", "the Americas"].map((region, i) =>
      rule("Pick two countries in " + region + ".", card => card.region === region,
        [nameLength, vowelCount, initialRank, nameLength][i]))
  },
  {
    name: "Words", rows: words, note: wordNote,
    rules: [
      rule("Pick two words that start with a vowel.", card => /^[aeiou]/i.test(card.label), nameLength),
      rule("Pick two words with at least two vowels.", card => vowels(card) >= 2, initialRank),
      rule("Pick two words with at least six letters.", card => letters(card) >= 6, vowelCount)
    ]
  },
  {
    name: "Football", rows: finals,
    note: "Men’s World Cup finals, 1930–2022. Extra-time goals count. Shootout penalties are excluded.",
    source: "https://worldfootballdatabase.com/lists/world-cup-finals/",
    rules: [
      rule("Pick two finals in which both teams scored.", card => card.both, yearGap),
      rule("Pick two finals played before 1990.", card => card.year < 1990, finalGoals),
      rule("Pick two finals with four or more goals.", card => card.goals >= 4, yearGap)
    ]
  },
  {
    name: "Food", rows: food, note: "Use common culinary categories. " + wordNote,
    rules: ["fruits", "vegetables", "herbs"].map((group, i) =>
      rule("Pick two " + group + ".", card => card.group === group, [nameLength, vowelCount, initialRank][i]))
  },
  {
    name: "Numbers", rows: integers,
    rules: [
      rule("Pick two multiples of 3.", card => card.n % 3 === 0, digitSum),
      rule("Pick two odd numbers.", card => card.n % 2 === 1, integer),
      rule("Pick two numbers with a digit sum of at least 10.", card => digitSum.read(card) >= 10, integer),
      rule("Pick two multiples of 4.", card => card.n % 4 === 0, digitSum)
    ]
  },
  {
    name: "History", rows: states,
    note: "Use the year a state joined the Union or ratified the U.S. Constitution.",
    source: "https://www.congress.gov/crs_external_products/R/PDF/R47747/R47747.1.pdf",
    rules: [
      rule("Pick two U.S. states that joined the Union before 1830.", card => card.year < 1830, yearGap),
      rule("Pick two U.S. states that joined the Union after 1830.", card => card.year > 1830, yearGap),
      rule("Pick two U.S. states with one-word names.", card => !card.label.includes(" "), yearGap)
    ]
  },
  {
    name: "Chemistry", rows: elements, source: "https://periodic-table.rsc.org/",
    rules: [
      rule("Pick two elements with one-letter symbols.", card => card.label.length === 1, atomic),
      rule("Pick two elements with even atomic numbers.", card => card.atomic % 2 === 0, atomic),
      rule("Pick two elements with atomic numbers below 20.", card => card.atomic < 20, initialRank)
    ]
  },
  {
    name: "Technology", rows: binaries,
    note: "The options are in binary (base 2). Compare their values in decimal.",
    rules: [
      rule("Pick two binary numbers that contain exactly three 1s.", card => ones(card) === 3, integer),
      rule("Pick two binary numbers that are even in decimal.", card => card.n % 2 === 0, integer),
      rule("Pick two binary numbers that contain at least four 1s.", card => ones(card) >= 4, integer)
    ]
  },
  {
    name: "Film", rows: film, note: "Use the Oscar ceremony year. " + wordNote,
    source: "https://awardsdatabase.oscars.org/",
    rules: [
      rule("Pick two films that won Best Picture before 2006.", card => card.year < 2006, nameLength),
      rule("Pick two films that won Best Picture from 2006 onward.", card => card.year >= 2006, yearGap),
      rule("Pick two Best Picture winners with one-word titles.", card => !card.label.includes(" "), yearGap)
    ]
  },
  {
    name: "Space", rows: moons, note: "Mean radii use NASA JPL’s published estimates.",
    source: "https://ssd.jpl.nasa.gov/sats/phys_par/",
    rules: [
      rule("Pick two moons of Jupiter.", card => card.planet === "Jupiter", radiusGap),
      rule("Pick two moons of Saturn.", card => card.planet === "Saturn", radiusGap),
      rule("Pick two moons in orbit around Uranus or Neptune.", card => ["Uranus", "Neptune"].includes(card.planet), radiusGap)
    ]
  },
  {
    name: "Calendar", rows: calendar, note: "Use the Gregorian calendar, including its leap-year rules.",
    rules: [
      rule("Pick two months with 30 days.", card => card.days === 30, startGap),
      rule("Pick two months with 31 days.", card => card.days === 31, startGap),
      rule("Pick two months in leap years.", card => card.year % 4 === 0, startGap),
      rule("Pick two months from the first half of a year.", card => card.month < 6, startGap)
    ]
  }
];

function combinations(n, k) {
  if (k > n || k < 0) return 0;

  let count = 1;
  for (let i = 1; i <= k; i++) count = count * (n - i + 1) / i;
  return Math.round(count);
}

function atRank(items, seats, rank) {
  const picked = [];

  for (let index = 0; seats; index++) {
    const group = combinations(items.length - index - 1, seats - 1);
    if (rank < group) {
      picked.push(items[index]);
      seats--;
    } else {
      rank -= group;
    }
  }

  return picked;
}

function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}

function compile(topic, topicIndex) {
  const cards = topic.rows.map((row, id) => ({ ...row, id }));

  return topic.rules.map((spec, ruleIndex) => {
    const value = spec.measure.read;
    const valid = cards.filter(spec.valid).sort((a, b) => value(a) - value(b) || a.id - b.id);
    const invalid = cards.filter(card => !spec.valid(card));
    let cut = 0;
    let size = 0;

    for (let i = 2; i <= valid.length - 3; i++) {
      if (value(valid[i - 1]) >= value(valid[i])) continue;

      const count = combinations(i, 2) * combinations(valid.length - i, 3) * combinations(invalid.length, 3);
      if (count > size) {
        size = count;
        cut = i;
      }
    }

    if (!size) throw new Error("Cannot build a board for " + topic.name + ": " + spec.prompt);

    const groups = [valid.slice(0, cut), valid.slice(cut), invalid];
    const seats = [2, 3, 3];

    let step = 97 + topicIndex * 12 + ruleIndex * 4;
    while (gcd(step, size) !== 1) step += 2;

    return { ...spec, topic, groups, seats, size, step, offset: (topicIndex * 731 + ruleIndex * 293 + 118) % size };
  });
}

const catalog = topics.map(compile);

function shuffle(cards, seed) {
  for (let i = cards.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function buildDay(day) {
  return series(ROUND_COUNT, index => {
    const slot = Math.max(0, day - LAUNCH) * ROUND_COUNT + index;
    const variants = catalog[slot % catalog.length];
    const occurrence = Math.floor(slot / catalog.length);
    const spec = variants[occurrence % variants.length];
    const cycle = Math.floor(occurrence / variants.length) % spec.size;
    let rank = (cycle * spec.step + spec.offset) % spec.size;

    const cards = spec.groups.flatMap((group, i) => {
      const count = combinations(group.length, spec.seats[i]);
      const picked = atRank(group, spec.seats[i], rank % count);
      rank = Math.floor(rank / count);
      return picked;
    });

    return { ...spec, cards: shuffle(cards, (slot + 23) * 317) };
  });
}

function evaluate(board, ids) {
  if (!Array.isArray(ids) || ids.length !== 2 || ids[0] === ids[1]) return null;

  const pair = ids.map(id => board.cards.find(card => card.id === id));
  if (pair.some(card => !card || !board.valid(card))) return null;

  const read = board.measure.read;
  const valid = board.cards.filter(board.valid).sort((a, b) => read(a) - read(b) || a.id - b.id);
  const best = [valid[0], valid.at(-1)];
  const difference = Math.abs(read(pair[1]) - read(pair[0]));
  const maximum = read(best[1]) - read(best[0]);

  return { pair, best, difference, maximum, points: Math.floor(difference / maximum * 100) };
}

const memory = new Map();
let storageOK = true;
let day;
let boards = [];
let results = [];
let index = 0;
let picks = [];
let showingSummary = false;

function readDay(value) {
  try {
    const stored = JSON.parse(localStorage.getItem(PREFIX + value));
    if (Array.isArray(stored)) {
      if (!storageOK && memory.has(value)) return memory.get(value);
      return stored;
    }
  } catch {
    storageOK = false;
  }

  return memory.get(value) || [];
}

function validateRun(record) {
  return boards.map((board, i) => {
    const entry = record[i];
    const result = evaluate(board, entry?.ids);
    return result ? { ids: entry.ids, points: result.points } : null;
  });
}

function saveDay() {
  memory.set(day, results);

  try {
    localStorage.setItem(PREFIX + day, JSON.stringify(results));
  } catch {
    storageOK = false;
  }
}

function firstOpen() {
  const position = results.findIndex(entry => !entry);
  return position < 0 ? ROUND_COUNT : position;
}

function startDay(value) {
  day = value;
  boards = buildDay(day);
  results = validateRun(readDay(day));
  index = Math.min(firstOpen(), ROUND_COUNT - 1);
  picks = [];
  showingSummary = firstOpen() === ROUND_COUNT;

  $("edition").textContent =
    "Mission " + String(edition()).padStart(3, "0") + " · " + date.format(day * DAY) + " UTC";
  $("game").hidden = false;
  $("share-text").hidden = true;
  $("share-status").textContent = "";
  $("share").textContent = "Copy result";

  render();
  if ($("stats").open) renderStats();
}

function edition() {
  return Math.max(0, day - LAUNCH) + 1;
}

function tick() {
  const now = Date.now();
  const today = Math.floor(now / DAY);
  if (today !== day) startDay(today);

  const left = Math.ceil(((today + 1) * DAY - now) / 1000);
  $("timer").dateTime = "PT" + left + "S";
  $("timer").textContent = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
    .map(value => String(value).padStart(2, "0")).join(":");
}

function make(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(text, onClick, className) {
  const element = make("button", text, className);
  element.type = "button";
  element.addEventListener("click", onClick);
  return element;
}

function openRound(position) {
  const previous = day;
  tick();
  if (day !== previous || position > firstOpen()) return;

  index = position;
  picks = [];
  showingSummary = false;
  render(true);
}

function render(focus = false) {
  const available = firstOpen();

  const progress = boards.map((board, i) => {
    const done = Boolean(results[i]);
    const item = button(undefined, () => openRound(i), done ? "round done" : "round");
    item.disabled = i > available;
    item.setAttribute("aria-label", "Question " + (i + 1) + ", " + board.topic.name + (done ? ", complete" : ""));

    if (!showingSummary && i === index) item.setAttribute("aria-current", "step");

    item.append(make("span", (done ? "✓ " : "") + (i + 1)), make("span", board.topic.name, "round-topic"));
    return item;
  });

  $("rounds").replaceChildren(...progress);
  $("question-panel").hidden = showingSummary;
  $("summary").hidden = !showingSummary;

  if (showingSummary) {
    renderSummary();
    if (focus) $("summary-title").focus();
    return;
  }

  const board = boards[index];
  const entry = results[index];

  $("topic").textContent = board.topic.name;
  $("question-number").textContent = "Question " + (index + 1) + " of " + ROUND_COUNT;
  $("question-title").textContent = board.prompt;
  $("goal").textContent = "Find the biggest gap in " + board.measure.label + ".";
  $("context").textContent = board.topic.note || "";
  $("context").hidden = !board.topic.note;
  $("feedback").textContent = "";
  $("answer-actions").hidden = Boolean(entry);
  $("reveal").hidden = !entry;

  $("options").replaceChildren(...board.cards.map(card => {
    const option = button(card.label, () => toggle(card.id), "option");
    option.dataset.id = card.id;
    option.disabled = Boolean(entry);
    return option;
  }));

  paintPicks(entry?.ids || picks);
  if (entry) reveal(board, entry);
  if (focus) $("question-title").focus();
}

function paintPicks(selection, invalid = []) {
  for (const option of $("options").children) {
    const id = Number(option.dataset.id);
    option.setAttribute("aria-pressed", String(selection.includes(id)));
    if (invalid.includes(id)) option.setAttribute("aria-invalid", "true");
    else option.removeAttribute("aria-invalid");
  }

  $("selection-count").textContent = selection.length + " of 2 selected";
  $("submit").disabled = selection.length !== 2;
}

function toggle(id) {
  const previous = day;
  tick();
  if (day !== previous || results[index]) return;

  if (picks.includes(id)) {
    picks = picks.filter(pick => pick !== id);
  } else if (picks.length < 2) {
    picks = [...picks, id];
  } else {
    $("feedback").textContent = "Deselect one answer before choosing another.";
    return;
  }

  $("feedback").textContent = "";
  paintPicks(picks);
}

function displayGap(board, value) {
  return number.format(value) + (board.measure.unit ? " " + board.measure.unit : "");
}

function reveal(board, entry) {
  const result = evaluate(board, entry.ids);
  const labels = result.pair.map(card => {
    const name = card.label;
    const value = board.measure.read(card);
    return board.measure.labelOnly || name === String(value)
      ? name
      : name + " (" + number.format(value) + ")";
  });

  $("round-score").textContent = result.points + " / 100 points";
  $("your-pair").textContent =
    "Your pair: " + labels.join(" + ") + " · Gap " + displayGap(board, result.difference);
  $("best-pair").textContent =
    "Best possible: " + result.best.map(card => card.label).join(" + ") +
    " · Gap " + displayGap(board, result.maximum);
  $("source").hidden = !board.topic.source;

  if (board.topic.source) $("source").href = board.topic.source;

  $("advance").textContent = firstOpen() === ROUND_COUNT ? "View mission score" : "Next question";
}

$("submit").addEventListener("click", () => {
  const previous = day;
  tick();
  if (day !== previous || picks.length !== 2) return;

  const saved = validateRun(readDay(day));
  results = results.map((entry, i) => saved[i] || entry);

  if (results[index]) {
    render();
    $("round-score").focus();
    return;
  }

  const board = boards[index];
  const evaluated = evaluate(board, picks);

  if (!evaluated) {
    const invalid = board.cards.filter(card => picks.includes(card.id) && !board.valid(card));
    const names = invalid.map(card => card.label);
    $("feedback").textContent =
      names.join(" and ") + (names.length === 1 ? " does not" : " do not") + " fit the rule.";
    paintPicks(picks, invalid.map(card => card.id));
    return;
  }

  results[index] = { ids: [...picks], points: evaluated.points };
  saveDay();
  picks = [];
  render();
  $("round-score").focus();
});

$("advance").addEventListener("click", () => {
  const previous = day;
  tick();
  if (day !== previous) return;

  if (firstOpen() < ROUND_COUNT) {
    openRound(firstOpen());
  } else {
    showingSummary = true;
    render(true);
  }
});

$("review").addEventListener("click", () => openRound(0));

function total(run) {
  return run.reduce((sum, entry) => sum + entry.points, 0);
}

function renderSummary() {
  $("total").textContent = total(results) + " / 500";
  $("breakdown").replaceChildren(...boards.map((board, i) => {
    const item = make("li");
    item.append(
      button(board.topic.name, () => openRound(i)),
      make("strong", results[i].points + " / 100")
    );
    return item;
  }));
}

$("share").addEventListener("click", async () => {
  const previous = day;
  tick();
  if (day !== previous || firstOpen() !== ROUND_COUNT) return;

  const lines = [
    "Missionle #" + String(edition()).padStart(3, "0") + " · " + total(results) + "/500",
    results.map(entry => (entry.points === 100 ? "🟩" : entry.points >= 50 ? "🟨" : "⬛") + " " + entry.points).join("  ")
  ];

  if (["https:", "http:"].includes(location.protocol)) {
    const url = new URL(location.href);
    url.search = "";
    url.hash = "";
    lines.push(url.href);
  }

  const text = lines.join("\n");

  try {
    await navigator.clipboard.writeText(text);

    if (day === previous) {
      $("share-status").textContent = "Score copied.";
      $("share").textContent = "Copied!";
    }
  } catch {
    if (day !== previous) return;

    $("share-text").value = text;
    $("share-text").hidden = false;
    $("share-text").focus();
    $("share-text").select();
    $("share-status").textContent = "Copy the selected result.";
  }
});

function completeDays() {
  const dates = new Set(memory.keys());

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(PREFIX)) dates.add(Number(key.slice(PREFIX.length)));
    }
  } catch {
    storageOK = false;
  }

  const complete = new Map();
  const sorted = [...dates].filter(value => Number.isInteger(value) && value <= day).sort((a, b) => a - b);

  for (const value of sorted) {
    const run = readDay(value);

    if (run.length === ROUND_COUNT &&
        run.every(entry => Number.isInteger(entry?.points) && entry.points >= 0 && entry.points <= 100)) {
      complete.set(value, total(run));
    }
  }

  return complete;
}

function renderStats() {
  const history = completeDays();
  let run = 0;
  let bestRun = 0;
  let last = -Infinity;
  let best = 0;

  for (const [value, score] of history) {
    run = value === last + 1 ? run + 1 : 1;
    last = value;
    bestRun = Math.max(bestRun, run);
    best = Math.max(best, score);
  }

  const current = last >= day - 1 ? run : 0;
  const stats = [
    ["Days completed", history.size],
    ["Best mission score", history.size ? best + "/500" : "—"],
    ["Current streak", current],
    ["Longest streak", bestRun]
  ];

  $("numbers").replaceChildren(...stats.map(([label, amount]) => {
    const item = make("div");
    item.append(make("dt", label), make("dd", amount));
    return item;
  }));

  $("history").replaceChildren(...series(7, offset => {
    const value = day - offset;
    const stamp = value * DAY;
    const item = make("li");
    item.append(
      make("span", weekday.format(stamp) + " · " + date.format(stamp)),
      make("strong", history.has(value) ? history.get(value) + "/500" : "—")
    );
    return item;
  }));

  $("storage-note").textContent = storageOK
    ? "Stats are stored in this browser."
    : "Browser storage is unavailable. Progress may reset when you close the page.";
}

$("stats-open").addEventListener("click", () => {
  tick();
  renderStats();
  $("stats").showModal();
});

window.addEventListener("storage", event => {
  tick();

  if (event.key === PREFIX + day || event.key === null) {
    const old = results[index];
    results = validateRun(readDay(day));
    showingSummary = firstOpen() === ROUND_COUNT && (showingSummary || !old);

    if (!showingSummary && index > firstOpen()) index = firstOpen();
    if (results[index]) picks = [];
    render();
  }

  if ($("stats").open) renderStats();
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) tick();
});

tick();
setInterval(tick, 1000);
