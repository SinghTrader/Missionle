export interface Point {
  x: number;
  y: number;
}

/** The map point at the centre of the view, and how many pixels one light-year takes. */
export interface Camera extends Point {
  scale: number;
}

export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** Moves between two views. Zooming by ratio makes it look even from start to end. */
export const mixCamera = (from: Camera, to: Camera, t: number): Camera => ({
  x: lerp(from.x, to.x, t),
  y: lerp(from.y, to.y, t),
  scale: from.scale * (to.scale / from.scale) ** t,
});

/** Overshoots a little before it settles on 1. */
export const pop = (t: number) => Math.max(0, 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);

export function bounds(points: Point[]) {
  const x = points.map(point => point.x);
  const y = points.map(point => point.y);
  return { minX: Math.min(...x), maxX: Math.max(...x), minY: Math.min(...y), maxY: Math.max(...y) };
}

/**
 * Frames all points, without zooming in further than a comfortable first jump. `size` is how large
 * the planets are drawn. The top needs the most room, for the ship and the map controls.
 */
export function fitCamera(points: Point[], width: number, height: number, size: number): Camera {
  const { minX, maxX, minY, maxY } = bounds(points);
  const sides = width < 480 ? 100 : 156;
  const top = 50 + 30 * size;
  const bottom = 18 + 24 * size;
  const scale = Math.min(
    Math.max(100, width - sides) / Math.max(2540, maxX - minX),
    Math.max(90, height - top - bottom) / Math.max(1140, maxY - minY),
  );
  return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 + (top - bottom) / 2 / scale, scale };
}

/** A point along the curved course between two stops, in screen space. */
export function curvePoint(from: Point, to: Point, t: number): Point {
  return {
    x: lerp(from.x, to.x, t),
    y: lerp(from.y, to.y, smooth(t)) - Math.sin(Math.PI * t) * (to.x - from.x) * 0.065,
  };
}
