import { expect, test } from "@playwright/test";
import { crane } from "../src/lib/origami/crane";
import type { Point } from "../src/lib/origami/paper";

const points = (t: number) =>
  crane(t).faces.flatMap(({ a, b, c }) => [a, b, c]);
const distance = (a: Point, b: Point) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test("pre-creases, square collapse, petal folds and narrowing keep panel edges rigid", () => {
  // The renderer merges coincident layers between steps. Within each step
  // all three edges of every moving panel should retain their lengths.
  for (const [from, to] of [
    [0, 299],
    [300, 584],
    [585, 667],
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
  const square = bounds(0.3);
  expect(square[0]).toBeCloseTo(Math.SQRT2);
  expect(square[1]).toBeCloseTo(square[0]);
  const bird = bounds(0.585);
  expect(bird[0]).toBeCloseTo(2 * (Math.SQRT2 - 1));
  expect(bird[1]).toBeCloseTo(2);
  expect(bird[2]).toBeCloseTo(0);
  expect(bounds(0.67)[0]).toBeLessThan(bird[0]);
  expect(bounds(0.83)[0]).toBeGreaterThan(1.4);
  expect(bounds(0.88)[2]).toBeLessThan(0.2);
  expect(bounds(1)[2]).toBeGreaterThan(2);
});

test("every fold fits the frame through a full turn", () => {
  let extent = 0;
  for (let tick = 0; tick <= 1000; tick++) {
    const t = tick / 1000;
    const { scale, tilt, lift } = crane(t);
    for (const [x, y, z] of points(t)) {
      const radius = Math.hypot(x, z) * scale;
      const height =
        Math.abs(y + lift) * scale * Math.cos(tilt) + radius * Math.sin(tilt);
      extent = Math.max(extent, radius, height);
    }
  }
  expect(extent).toBeLessThan(0.49);
});
