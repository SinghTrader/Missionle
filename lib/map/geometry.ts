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

export function bounds(points: Point[]) {
  const x = points.map(point => point.x);
  const y = points.map(point => point.y);
  return { minX: Math.min(...x), maxX: Math.max(...x), minY: Math.min(...y), maxY: Math.max(...y) };
}

/** Frames all points, without zooming in further than a comfortable first jump. */
export function fitCamera(points: Point[], width: number, height: number): Camera {
  const { minX, maxX, minY, maxY } = bounds(points);
  const padding = width < 480 ? 100 : 156;
  return {
    x: (minX + maxX) / 2,
    y: (minY + maxY) / 2,
    scale: Math.min(
      Math.max(100, width - padding) / Math.max(2540, maxX - minX),
      Math.max(90, height - 108) / Math.max(1140, maxY - minY),
    ),
  };
}

/** A point along the curved course between two stops, in screen space. */
export function curvePoint(from: Point, to: Point, t: number): Point {
  return {
    x: lerp(from.x, to.x, t),
    y: lerp(from.y, to.y, smooth(t)) - Math.sin(Math.PI * t) * (to.x - from.x) * 0.065,
  };
}
