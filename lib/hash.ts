/** FNV-1a. Missions, skies and share cards all derive from it, so it must stay stable. */
export function hash(value: string | number): number {
  let code = 2166136261;
  for (const char of String(value)) code = Math.imul(code ^ char.charCodeAt(0), 16777619);
  return code >>> 0;
}

/** A small deterministic random generator for artwork. */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
