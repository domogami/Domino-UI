import { Paper, between, ease, mix, type Point } from "./paper";

export function crane(t: number) {
  const pinch = ease(t, 0, 0.48);
  const neck = ease(t, 0.28, 0.72);
  const tail = ease(t, 0.22, 0.64);
  const spread = ease(t, 0.57, 0.95);
  const nod = ease(t, 0.72, 1);
  const pose = ease(t, 0.1, 0.93);
  const paper = new Paper(
    "teal",
    -0.51 * pose,
    mix(1.15, 0.25, pose),
    mix(0.333, 0.392, neck),
    -0.245 * pose,
  );
  const peak: Point = [0, 0.17 * pinch, 0];
  const left: Point = [mix(-0.35, -0.45, pinch), -0.075 * pinch, 0];
  const right: Point = [mix(0.47, 0.35, pinch), -0.075 * pinch, 0];

  // The four corners of the diamond become the head, tail and two wingtips.
  // Bend the tip around the end of the neck, never around the world origin.
  const n = 0.97 * neck + 0.2 * Math.sin(neck * Math.PI);
  const crown: Point = [
    left[0] - 0.69 * Math.cos(n),
    left[1] + 0.69 * Math.sin(n),
    0,
  ];
  const beak: Point = [
    crown[0] - 0.32 * Math.cos(n - 1.58 * nod),
    crown[1] + 0.32 * Math.sin(n - 1.58 * nod),
    0,
  ];
  const tip: Point = [
    right[0] + 0.89 * Math.cos(0.62 * tail),
    right[1] + 0.89 * Math.sin(0.62 * tail),
    0,
  ];
  paper.line(left, crown, 1, 0.24 + pinch * 0.65);
  paper.line(crown, beak, 1, 0.24 + pinch * 0.65);
  paper.line(right, tip, 1, 0.24 + pinch * 0.65);

  for (const side of [-1, 1]) {
    const keel: Point = [
      0.07 * pinch,
      -0.36 * pinch,
      side * mix(0.37, 0.22, pinch),
    ];
    const angle = 1.45 * pinch - 0.525 * spread + 0.08 * ease(t, 0.91, 1);
    const wing: Point = [
      0.26 * pinch,
      keel[1] + 1.23 * Math.sin(angle),
      side * (Math.abs(keel[2]) + mix(0.99, 1.23, pinch) * Math.cos(angle)),
    ];
    const brow = between(
      [-1.12, 0, side * 0.24],
      [crown[0] - 0.085, crown[1] - 0.13, side * 0.067],
      pinch,
    );
    const chest = between(
      [-0.69, 0, side * 0.67],
      [-0.33, -0.205, side * 0.2],
      pinch,
    );
    const rump = between(
      [0.68, 0, side * 0.68],
      [0.35, -0.18, side * 0.2],
      pinch,
    );
    const ridge = between(keel, wing, 0.5);
    ridge[0] -= 0.01 * pinch;
    ridge[1] += 0.03 * pinch;

    paper.face(peak, left, keel, 0.1 * pinch);
    paper.face(peak, right, keel, -0.08 * pinch);
    paper.face(left, crown, brow, 0.05 * pinch);
    paper.face(brow, beak, crown, -0.16 * pinch);
    paper.face(left, brow, chest, -0.09 * pinch);
    paper.face(tip, right, rump, 0.08 * pinch);
    paper.face(left, chest, keel, -0.16 * pinch);
    paper.face(right, rump, keel, -0.18 * pinch);
    paper.face(chest, keel, ridge, -0.07 * pinch);
    paper.face(chest, ridge, wing, 0.02 * pinch);
    paper.face(rump, keel, ridge, -0.18 * pinch);
    paper.face(rump, ridge, wing, 0.13 * pinch);

    paper.line(beak, brow);
    paper.line(brow, chest);
    paper.line(chest, wing);
    paper.line(wing, rump);
    paper.line(rump, tip);
    for (const [a, b] of [
      [left, peak],
      [right, peak],
      [keel, peak],
      [keel, chest],
      [keel, rump],
      [crown, brow],
      [brow, left],
      [ridge, wing],
      [ridge, keel],
      [ridge, rump],
    ])
      paper.line(a, b, 0.72, 0.23 + 0.43 * pinch);
    paper.hatch(keel, ridge, rump, 14, 0.88 * pinch);
    paper.hatch(chest, keel, ridge, 24, 0.78 * pinch);
    paper.hatch(keel, rump, wing, 16, 0.65 * pinch);
    paper.hatch(chest, wing, ridge, 30, 0.8 * pinch);
    paper.hatch(brow, chest, left, 15, 0.4 * pinch);
  }
  return paper;
}
