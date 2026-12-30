// World coordinates are Y-up, with +Z toward the viewer. Each pose is a
// function of progress, so reversing a scroll retraces exactly the same folds.
export type Point = [number, number, number];
export type Stock = "blush" | "teal" | "sage";
export type Face = { a: Point; b: Point; c: Point; tone: number };
export type Stroke = { a: Point; b: Point; weight: number; opacity: number };

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function ease(t: number, start: number, end: number) {
  const x = clamp((t - start) / (end - start));
  return x * x * (3 - 2 * x);
}
export function between(a: Point, b: Point, t: number): Point {
  return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
}

export class Paper {
  faces: Face[] = [];
  strokes: Stroke[] = [];

  constructor(
    readonly stock: Stock,
    readonly turn: number,
    readonly tilt: number,
    readonly scale: number,
    readonly lift: number,
  ) {}

  face(a: Point, b: Point, c: Point, tone = 0) {
    this.faces.push({ a, b, c, tone });
  }

  line(a: Point, b: Point, weight = 1, opacity = 0.85) {
    this.strokes.push({ a, b, weight, opacity });
  }

  // Short, uneven pencil marks retreat from an exposed edge into the fold.
  hatch(a: Point, b: Point, c: Point, count: number, strength: number) {
    for (let i = 1; i <= count; i++) {
      const t = i / (count + 1);
      const from = between(a, b, t);
      const length = (0.12 + 0.06 * Math.sin(i * 7.13)) * (1.35 - t);
      this.line(from, between(from, c, length), 0.57, strength);
    }
  }
}
