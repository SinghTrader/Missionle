import type { Aliases, Question, QuestionBank } from "./types";

const list = (text: string) => text.split("|");
const range = (start: number, end: number) =>
  Array.from({ length: end - start + 1 }, (_, index) => start + index);

export function question(prompt: string, answers: string | string[], aliases: Aliases = {}): Question {
  return { prompt, answers: typeof answers === "string" ? list(answers) : answers, aliases };
}

const elements = list("Hydrogen|Helium|Lithium|Beryllium|Boron|Carbon|Nitrogen|Oxygen|Fluorine|Neon|Sodium|Magnesium|Aluminium|Silicon|Phosphorus|Sulfur|Chlorine|Argon|Potassium|Calcium|Scandium|Titanium|Vanadium|Chromium|Manganese|Iron|Cobalt|Nickel|Copper|Zinc|Gallium|Germanium|Arsenic|Selenium|Bromine|Krypton");
const symbols = list("H|He|Li|Be|B|C|N|O|F|Ne|Na|Mg|Al|Si|P|S|Cl|Ar|K|Ca|Sc|Ti|V|Cr|Mn|Fe|Co|Ni|Cu|Zn|Ga|Ge|As|Se|Br|Kr");
const elementAliases: Aliases = Object.fromEntries(elements.map((name, i) => [name, [symbols[i]]]));
elementAliases.Aluminium.push("Aluminum");
elementAliases.Sulfur.push("Sulphur");

const months = list("January|February|March|April|May|June|July|August|September|October|November|December");
const monthAliases: Aliases = Object.fromEntries(months.map(month => [month, [month.slice(0, 3)]]));
monthAliases.September.push("Sept");
const filmTitles = list("Driving Miss Daisy|Dances with Wolves|The Silence of the Lambs|Unforgiven|Schindler’s List|Forrest Gump|Braveheart|The English Patient|Titanic|Shakespeare in Love|American Beauty|Gladiator|A Beautiful Mind|Chicago|The Lord of the Rings: The Return of the King|Million Dollar Baby|Crash|The Departed|No Country for Old Men|Slumdog Millionaire|The Hurt Locker|The King’s Speech|The Artist|Argo|12 Years a Slave|Birdman|Spotlight|Moonlight|The Shape of Water|Green Book|Parasite|Nomadland|CODA|Everything Everywhere All at Once|Oppenheimer|Anora");

const filmAliases: Aliases = {
  "The Lord of the Rings: The Return of the King": [
    "The Return of the King", "Return of the King",
    "Lord of the Rings Return of the King", "LOTR Return of the King"
  ],
  Birdman: ["Birdman or The Unexpected Virtue of Ignorance"],
  "12 Years a Slave": ["Twelve Years a Slave"],
  "Everything Everywhere All at Once": ["EEAAO"]
};
const hostNames: Aliases = {
  Germany: ["West Germany", "Federal Republic of Germany", "Deutschland"],
  "United States": ["USA", "US", "United States of America"],
  "South Africa": ["RSA"],
  "South Korea": ["Korea Republic", "Republic of Korea"]
};
const prime = (value: number) => value > 1 && range(2, Math.floor(Math.sqrt(value))).every(divisor => value % divisor !== 0);
export const numerical = (prompt: string, values: number[]) => question(prompt, values.map(String));
export const sources: Record<string, string> = {
  Geography: "https://unstats.un.org/unsd/methodology/m49/overview",
  Space: "https://science.nasa.gov/solar-system/",
  Chemistry: "https://periodic-table.rsc.org/",
  Film: "https://awardsdatabase.oscars.org/",
  History: "https://www.archives.gov/founding-docs/constitution-q-and-a",
  Football: "https://www.fifa.com/en/tournaments/mens/worldcup"
};

// The launch bank. Question and answer order decide earlier missions, so never reorder it.
export const launchBank: QuestionBank = {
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

// The easier bank, used from the 31 December 2026 UTC reset onwards.
export const currentBank: QuestionBank = {
  Geography: [
    launchBank.Geography[0], launchBank.Geography[1], launchBank.Geography[2],
    question("Name a country in the United Kingdom.", "England|Scotland|Wales|Northern Ireland")
  ],
  Space: [
    launchBank.Space[0],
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
    launchBank.Calendar[0], launchBank.Calendar[1],
    question("Name a day of the weekend.", "Saturday|Sunday")
  ],
  Numbers: [
    numerical("Type a multiple of 5 between 10 and 35, inclusive.", [10, 15, 20, 25, 30, 35]),
    numerical("Type an even number between 2 and 12, inclusive.", [2, 4, 6, 8, 10, 12]),
    numerical("What total can you roll with two standard dice?", [7, 6, 8, 5, 9, 4, 10, 3, 11, 2, 12])
  ],
  Games: [launchBank.Games[0], launchBank.Games[1], launchBank.Games[2]],
  Colours: [
    question("Name a colour on a standard three-light traffic signal.", "Red|Green|Yellow", { Yellow: ["Amber", "Orange"] }),
    launchBank.Technology[2],
    question("Name a primary colour in the traditional painters’ colour wheel.", "Red|Blue|Yellow")
  ]
};
