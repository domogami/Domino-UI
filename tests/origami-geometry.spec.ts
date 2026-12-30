import { expect, test } from "@playwright/test";
import { crane } from "../src/lib/origami/crane";
import type { Paper, Point } from "../src/lib/origami/paper";
import { rose } from "../src/lib/origami/rose";

const points = (t: number) =>
  crane(t).faces.flatMap(({ a, b, c }) => [a, b, c]);
const distance = (a: Point, b: Point) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test("square collapse, petal folds and narrowing keep panel edges rigid", () => {
  // The renderer merges coincident layers between steps. Within each step
  // all three edges of every moving panel should retain their lengths.
  for (const [from, to] of [
    [0, 279],
    [280, 479],
    [480, 579],
  ]) {
    const edges = (tick: number) =>
      crane(tick / 1000).faces.flatMap(({ a, b, c }) => [
        distance(a, b),
        distance(b, c),
        distance(c, a),
      ]);
    const reference = edges(from);
    let error = 0;
    for (let tick = from; tick <= to; tick++) {
      edges(tick).forEach((length, i) => {
        error = Math.max(error, Math.abs(length - reference[i]));
      });
    }
    expect(error).toBeLessThan(1e-8);
  }
});

test("a two-unit square forms the traditional square base and long bird base", () => {
  const bounds = (t: number) => {
    const vertices = points(t);
    return [0, 1, 2].map((axis) => {
      const values = vertices.map((v) => v[axis]);
      return Math.max(...values) - Math.min(...values);
    });
  };
  const [width, height, depth] = bounds(0);
  expect(width).toBeCloseTo(2 * Math.SQRT2);
  expect(height).toBe(0);
  expect(depth).toBeCloseTo(width);
  const square = bounds(0.28);
  expect(square[0]).toBeCloseTo(Math.SQRT2);
  expect(square[1]).toBeCloseTo(square[0]);
  const bird = bounds(0.48);
  expect(bird[0]).toBeCloseTo(2 * (Math.SQRT2 - 1));
  expect(bird[1]).toBeCloseTo(2);
  expect(bird[2]).toBeCloseTo(0);
  expect(bounds(0.58)[0]).toBeLessThan(bird[0]);
  expect(bounds(0.8)[0]).toBeGreaterThan(1.4);
  expect(bounds(0.58)[2]).toBeCloseTo(0);
  expect(bounds(1)[2]).toBeGreaterThan(2);
});

test("the sheet closes immediately and the tips lift once without a turn-over", () => {
  const extent = (t: number, axis: number) =>
    Math.max(...points(t).map((p) => Math.abs(p[axis])));
  // The four corners gather without ever flattening out again.
  for (let n = 1; n <= 28; n++) {
    expect(extent(n / 100, 2)).toBeLessThan(extent((n - 1) / 100, 2));
  }
  // A pre-fold would lift and lower the legs before the final reverse fold.
  // Each tip travels one unit from the pivot in the centre plane.
  for (const side of [-1, 1]) {
    let previous = -1;
    for (let n = 59; n <= 79; n++) {
      const tip = points(n / 100).find(
        ([x, y, z]) => side * x > 0 && z === 0 && Math.hypot(x, y) > 0.99,
      );
      expect(tip).toBeDefined();
      expect(tip![1]).toBeGreaterThanOrEqual(previous);
      previous = tip![1];
    }
  }
  for (let n = 0; n <= 100; n++)
    expect(Math.abs(crane(n / 100).turn)).toBeLessThan(Math.PI / 4);
});

test("the loader switches drawings on the same four sheet corners", () => {
  function corners({ faces, turn, tilt, lift, scale }: Paper) {
    const projected = faces
      .flatMap(({ a, b, c }) => [a, b, c])
      .filter(([x, , z]) => Math.hypot(x, z) > 1.41)
      .map(([x, y, z]) => {
        const u = x * Math.cos(turn) + z * Math.sin(turn);
        const depth = z * Math.cos(turn) - x * Math.sin(turn);
        const v = (y + lift) * Math.cos(tilt) - depth * Math.sin(tilt);
        return [u, v].map((n) => (n * scale).toFixed(5)).join(",");
      });
    return new Set(projected);
  }
  const sheet = corners(crane(0));
  expect(sheet.size).toBe(4);
  expect(corners(rose(0, true))).toEqual(sheet);
});

test("every fold fits the frame through a full turn", () => {
  let extent = 0;
  for (let tick = 0; tick <= 1000; tick++) {
    const t = tick / 1000;
    for (const { scale, tilt, lift, faces } of [crane(t), rose(t, true)]) {
      for (const [x, y, z] of faces.flatMap(({ a, b, c }) => [a, b, c])) {
        const radius = Math.hypot(x, z) * scale;
        const height =
          Math.abs(y + lift) * scale * Math.cos(tilt) + radius * Math.sin(tilt);
        extent = Math.max(extent, radius, height);
      }
    }
  }
  expect(extent).toBeLessThan(0.49);
});
