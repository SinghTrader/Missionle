/** localStorage, or plain memory for this visit when the browser refuses to store anything. */
const memory = new Map<string, string>();
let available = true;

export const canStore = () => available;

export function read(key: string): string | null {
  const held = memory.get(key);
  if (held !== undefined) return held;
  try {
    return localStorage.getItem(key);
  } catch {
    available = false;
    return null;
  }
}

export function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    available = false;
    memory.set(key, value);
  }
}

export function readJson(key: string): unknown {
  try {
    return JSON.parse(read(key) ?? "null");
  } catch {
    return null;
  }
}

export function allKeys(): string[] {
  const keys = new Set(memory.keys());
  try {
    for (let index = 0; index < localStorage.length; index++) keys.add(localStorage.key(index) ?? "");
  } catch {
    available = false;
  }
  return [...keys];
}
