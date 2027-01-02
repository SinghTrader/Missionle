interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  colors: readonly string[];
}

export const FLAME = ["#ffffff", "#fff3c4", "#ffcd8b", "#ff8a5c", "#c2477a", "#4a2f7a"] as const;
export const SMOKE = ["#ffe3c4", "#e9bfc4", "#b08bb8", "#6f5a96", "#3b3570"] as const;
const LIMIT = 900;

/** Sparks, flames and smoke. Positions are in CSS pixels, with the height measured in the world. */
export class Particles {
  private all: Particle[] = [];

  add(x: number, y: number, vx: number, vy: number, life: number, size: number, colors: readonly string[]) {
    if (this.all.length < LIMIT) this.all.push({ x, y, vx, vy, age: 0, life, size, colors });
  }

  /**
   * A jet that blows downwards, as wide and as strong as asked. `travelled` is how far the engine moved
   * since the last frame, so that a fast engine still leaves one unbroken flame.
   */
  jet(x: number, y: number, power: number, width: number, travelled = 0, colors: readonly string[] = FLAME) {
    const count = Math.min(9, Math.ceil(power * 3 + travelled / 9));
    for (let index = 0; index < count; index++) {
      const spread = Math.random() - 0.5;
      this.add(
        x + spread * width, y - Math.random() * travelled, spread * 60 * power, -(150 + Math.random() * 260) * power,
        0.16 + Math.random() * 0.34 * power, Math.random() < 0.35 * power ? 3 : Math.random() < 0.6 ? 2 : 1, colors,
      );
    }
  }

  burst(x: number, y: number, count: number, speed: number, colors: readonly string[]) {
    for (let index = 0; index < count; index++) {
      const angle = Math.random() * Math.PI * 2;
      const push = speed * (0.25 + Math.random() * 0.75);
      this.add(x, y, Math.cos(angle) * push, Math.sin(angle) * push, 0.5 + Math.random() * 0.9, Math.random() < 0.3 ? 2 : 1, colors);
    }
  }

  step(seconds: number) {
    for (const particle of this.all) {
      particle.age += seconds;
      particle.x += particle.vx * seconds;
      particle.y += particle.vy * seconds;
      // Flames that hit the launch pad splash sideways.
      if (particle.y < 3 && particle.vy < -40) {
        particle.y = 3;
        particle.vx += (particle.x < 0 ? -1 : 1) * (80 + Math.random() * 220);
        particle.vy = Math.random() * 40;
      }
      const drag = 1 - Math.min(0.9, seconds * 1.8);
      particle.vx *= drag;
      particle.vy *= drag;
    }
    this.all = this.all.filter(particle => particle.age < particle.life);
  }

  draw(ctx: CanvasRenderingContext2D, toX: (x: number) => number, toY: (height: number) => number) {
    for (const { x, y, age, life, size, colors } of this.all) {
      ctx.fillStyle = colors[Math.min(colors.length - 1, Math.floor((age / life) * colors.length))];
      ctx.fillRect(Math.round(toX(x) - size / 2), Math.round(toY(y) - size / 2), size, size);
    }
  }

  clear() {
    this.all = [];
  }
}
