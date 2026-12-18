"use strict";

(() => {
  const $ = id => document.getElementById(id);
  const game = $("game");
  if (!game || !$("map-view")) return;

  const dayMs = 86_400_000;
  const launch = Date.UTC(2026, 11, 4) / dayMs;
  const rounds = 5;
  const prefix = "missionle-route-v1:";
  const archivePrefix = "missionle-archive-v1:";
  const archiveDays = 7;
  const home = { x: 0, y: 0, label: "Home Base", jump: 0, distance: 0 };
  const number = new Intl.NumberFormat("en-US");
  const calendar = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const archiveDate = new Intl.DateTimeFormat("en-US", {
    weekday: "short", month: "short", day: "numeric", timeZone: "UTC"
  });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const format = value => number.format(Math.round(value)) + " LY";
  const list = text => text.split("|");
  const range = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => i + start);
  const mapView = $("map-view");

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
