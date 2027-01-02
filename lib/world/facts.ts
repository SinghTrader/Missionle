/** Lines of text along the route. Distances are real, rounded, and in light-years. */
export interface Fact { ly: number; text: string; zone?: boolean }

/**
 * Light from Earth needs one year per light-year. Anyone far enough away who looks back sees the past,
 * so each of these belongs exactly as many light-years out as it happened years ago. Years BC are negative.
 */
const LOOK_BACK: [year: number, text: string][] = [
  [1969, "look back at Earth: someone is walking on the Moon"],
  [1920, "our very first radio shows are just arriving here"],
  [1492, "look back: Columbus is still looking for India"],
  [1021, "look back: Vikings are chopping wood in America"],
  [80, "look back: the Colosseum has just opened"],
  [-446, "look back: the Parthenon is half finished"],
  [-1330, "look back: Tutankhamun is on the throne"],
  [-2000, "look back: the last mammoths are still alive"],
  [-2590, "look back: the Great Pyramid is a building site"],
  [-3500, "look back: somebody is inventing the wheel"],
];

const PLACES: Fact[] = [
  { ly: 180, text: "THE LOCAL BUBBLE", zone: true },
  { ly: 380, text: "nearly every star you can see from home is this close" },
  { ly: 750, text: "TrES-2b is here, a planet blacker than coal" },
  { ly: 1230, text: "THE ORION NEBULA", zone: true },
  { ly: 1340, text: "stars are being born in this cloud" },
  { ly: 1560, text: "Gaia BH1, the nearest black hole we know of" },
  { ly: 2230, text: "every spacecraft ever built is still behind you" },
  { ly: 2860, text: "THE LONG DARK", zone: true },
  { ly: 3050, text: "nobody here has heard from Earth yet" },
  { ly: 3700, text: "if you wave now, they see it in 3,700 years" },
  { ly: 4280, text: "THE SAGITTARIUS ARM", zone: true },
  { ly: 5000, text: "the Boomerang Nebula, the coldest place we know" },
  { ly: 6050, text: "you have not even crossed a tenth of the Milky Way" },
  { ly: 6500, text: "the Crab Nebula, what is left of a star that blew up" },
  { ly: 6830, text: "THE PILLARS OF CREATION", zone: true },
  { ly: 7000, text: "a perfect mission ends here" },
];

export function routeFacts(year: number): Fact[] {
  const past = LOOK_BACK.map(([then, text]) => ({ ly: year - then, text }));
  return [...PLACES, ...past].sort((a, b) => a.ly - b.ly);
}
