// World coordinates are Y-up, with +Z toward the viewer. Each pose is a
// function of progress, so reversing a scroll retraces exactly the same folds.
export type Point = [number, number, number];
export type Finish = "paper" | "ink" | "sketch";
export type Stock = "blush" | "teal" | "sage";
type Wash = number | "ochre" | "floral" | "leaf" | "mint";
export type Face = { a: Point; b: Point; c: Point; tone: number; wash?: Wash };
export type Stroke = {
  a: Point;
  b: Point;
  weight: number;
  opacity: number;
  pencil?: boolean;
  sketchInk?: Point;
};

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
  washStrength = 1;

  constructor(
    readonly stock: Stock,
    readonly turn: number,
    readonly tilt: number,
    readonly scale: number,
    readonly lift: number,
    readonly zoom = 1,
  ) {}

  // A wash sets the amount of colored pencil on a panel in Sketch.
  face(a: Point, b: Point, c: Point, tone = 0, wash?: Wash) {
    this.faces.push({ a, b, c, tone, wash });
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
      this.strokes.push({
        a: from,
        b: between(from, c, length),
        weight: 0.57,
        opacity: strength,
        pencil: true,
      });
    }
  }
}
