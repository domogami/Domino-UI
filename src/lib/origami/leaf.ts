import { Paper, between, ease, type Point } from "./paper";

// A small pleated leaf with two halves hinged along the midrib.
export function leaf(t: number) {
  const bend = ease(t, 0, 0.8);
  const paper = new Paper("sage", 0.55 * bend, 1.15 - 0.3 * bend, 0.44, 0);
  const base: Point = [-1, -0.16 * bend, 0];
  const tip: Point = [1, 0.08 * bend, 0];
  const spine: Point = [0, 0.1 * bend, 0];
  paper.line(base, spine);
  paper.line(spine, tip);
  for (const s of [-1, 1]) {
    const crease = ease(t, s > 0 ? 0.1 : 0, s > 0 ? 1 : 0.9);
    const angle = 1.25 * crease;
    const edge: Point = [
      -0.17 * crease,
      0.32 * Math.sin(angle),
      s * Math.cos(angle),
    ];
    const start = between([-0.5, 0, 0.5 * s], [-0.61, 0.18, 0.26 * s], crease);
    const end = between([0.5, 0, 0.5 * s], [0.43, 0.25, 0.29 * s], crease);
    paper.face(base, start, spine);
    paper.face(start, edge, spine, crease * 0.1);
    paper.face(edge, end, spine, -crease * 0.08);
    paper.face(end, tip, spine);
    paper.line(base, start);
    paper.line(start, edge);
    paper.line(edge, end);
    paper.line(end, tip);
    paper.line(spine, end, 0.7, 0.48);
    paper.hatch(start, edge, spine, 9, 0.62 * bend);
  }
  return paper;
}
