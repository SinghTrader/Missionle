import { getSettings } from "./settings";

/** Every sound is made on the spot, so there is nothing to download. */
let audio: { context: AudioContext; out: GainNode; noise: AudioBuffer } | null = null;

/** Browsers only allow sound after a click, so this is called from one. */
export function unlockSound() {
  if (!getSettings().sound) return;
  try {
    if (!audio) {
      const context = new AudioContext();
      const out = context.createGain();
      out.gain.value = 0.34;
      const limiter = context.createDynamicsCompressor();
      out.connect(limiter).connect(context.destination);
      const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const samples = noise.getChannelData(0);
      for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
      audio = { context, out, noise };
    }
    void audio.context.resume();
  } catch {
    audio = null;
  }
}

const ready = () => (audio && getSettings().sound && audio.context.state === "running" ? audio : null);

interface Tone {
  from: number;
  to?: number;
  at?: number;
  length?: number;
  volume?: number;
  shape?: OscillatorType;
}

function tone({ from, to = from, at = 0, length = 0.12, volume = 0.3, shape = "square" }: Tone) {
  const now = ready();
  if (!now) return;
  const start = now.context.currentTime + at;
  const source = now.context.createOscillator();
  const gain = now.context.createGain();
  source.type = shape;
  source.frequency.setValueAtTime(from, start);
  source.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(gain).connect(now.out);
  source.start(start);
  source.stop(start + length + 0.02);
}

/** Filtered noise: engines, wind and bangs. */
function rush({ from, to, length, volume, swell = 0.05 }: { from: number; to: number; length: number; volume: number; swell?: number }) {
  const now = ready();
  if (!now) return;
  const start = now.context.currentTime;
  const source = now.context.createBufferSource();
  const filter = now.context.createBiquadFilter();
  const gain = now.context.createGain();
  source.buffer = now.noise;
  source.loop = true;
  filter.type = "lowpass";
  filter.Q.value = 2;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + swell);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter).connect(gain).connect(now.out);
  source.start(start);
  source.stop(start + length + 0.05);
}

const SCALE = [262, 330, 392, 523, 659, 784];

export const sound = {
  click: () => tone({ from: 520, to: 760, length: 0.06, volume: 0.16 }),
  count: () => tone({ from: 440, length: 0.09, volume: 0.2 }),
  go: () => tone({ from: 880, length: 0.24, volume: 0.22 }),
  ignite: () => rush({ from: 90, to: 420, length: 1.3, volume: 0.9, swell: 0.9 }),
  liftoff: () => rush({ from: 900, to: 120, length: 3, volume: 1, swell: 0.12 }),
  climb(seconds: number) {
    rush({ from: 1400, to: 160, length: seconds, volume: 0.42, swell: 0.1 });
    tone({ from: 130, to: 520, length: seconds * 0.9, volume: 0.07, shape: "triangle" });
  },
  /** One step up the scale for every line an answer passes. */
  pass: (index: number) => tone({ from: SCALE[index] * 2, length: 0.16, volume: 0.17 }),
  reveal(index: number) {
    for (let note = 0; note <= Math.min(index + 1, 5); note++) {
      tone({ from: SCALE[note], at: note * 0.07, length: note > index ? 0.5 : 0.18, volume: 0.2 });
    }
    if (index >= 4) rush({ from: index === 5 ? 3000 : 1200, to: 70, length: index === 5 ? 1.8 : 1, volume: 0.9 });
  },
  wrong() {
    tone({ from: 190, to: 130, length: 0.13, volume: 0.22 });
    tone({ from: 150, to: 92, at: 0.11, length: 0.18, volume: 0.22 });
  },
  almost: () => tone({ from: 587, to: 440, length: 0.16, volume: 0.18 }),
  hurry: () => tone({ from: 980, length: 0.045, volume: 0.16 }),
  lost: () => [392, 330, 262, 196].forEach((from, step) => tone({ from, at: step * 0.14, length: 0.2, volume: 0.2, shape: "triangle" })),
  done: () => [262, 392, 523, 659, 784, 1047].forEach((from, step) => tone({ from, at: step * 0.09, length: 0.28, volume: 0.17 })),
};
