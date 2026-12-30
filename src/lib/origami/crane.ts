import { Paper, between, ease, mix, type Point } from "./paper";

const { PI, SQRT2, sin, cos, atan, tan } = Math;
const sides = [-1, 1];
// A 2 × 2 square. In the collapsed base y = 0 is the petal hinge.
// The angle bisectors of the square and bird bases are 22½° and 11¼°.
const h = SQRT2 - 1;
const slope = tan(PI / 16);
const apex: Point = [0, h, 0];
const center: Point = [0, 0, 0];
const bottom: Point = [0, -1, 0];

// Rotate in the plane perpendicular to an axis through the flat packet.
function hinge(p: Point, a: Point, b: Point, angle: number): Point {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const r = ((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / len;
  const s = (r * (1 - cos(angle))) / len;
  return [p[0] - s * dy, p[1] + s * dx, r * sin(angle)];
}

// The diagonal mountain folds and perpendicular valleys are the eight
// radii from the centre to the four corners and four edge midpoints.
function square(paper: Paper, t: number) {
  const theta = (PI / 2) * ease(t, 0.16, 0.3);
  const phi = 2 * atan(sin(theta));
  const crease = Math.min(3, Math.floor(t / 0.04));
  const turn = [0, PI / 2, PI / 4, -PI / 4][crease];
  const bend =
    PI * 0.92 * sin(PI * ease(t, crease * 0.04, crease * 0.04 + 0.04));
  function bendHalf(p: Point): Point {
    if (t >= 0.16) return p;
    const r = Math.max(0, p[0] * cos(turn) + p[2] * sin(turn));
    return [
      p[0] + r * cos(turn) * (cos(bend) - 1),
      h + r * sin(bend) * (crease < 2 ? 1 : -1),
      p[2] + r * sin(turn) * (cos(bend) - 1),
    ];
  }
  for (const side of sides)
    for (const face of sides) {
      const wing = bendHalf([
        0,
        h - SQRT2 * sin(theta),
        face * SQRT2 * cos(theta),
      ]);
      const leg = bendHalf([side * SQRT2 * cos(phi), h - SQRT2 * sin(phi), 0]);
      const mid = bendHalf([
        side / SQRT2,
        h - sin(theta) / SQRT2,
        (face * cos(theta)) / SQRT2,
      ]);
      paper.face(apex, mid, wing);
      paper.face(apex, mid, leg, -0.07 * sin(theta));
      paper.line(wing, mid);
      paper.line(mid, leg);
      paper.line(apex, wing, 0.6, 0.28);
      paper.line(apex, leg, 0.6, 0.28);
      paper.line(apex, mid, 0.6, 0.25);
    }
}

function petal(paper: Paper, t: number, side: number, face: number) {
  const start = face === -1 ? 0.3 : 0.47;
  const tuck =
    ease(t, start, start + 0.028) - ease(t, start + 0.037, start + 0.058);
  const press = ease(t, 0.328, 0.346) - ease(t, 0.346, 0.366);
  // Leave a little air in the raised flap while turning the packet.
  const flex =
    face < 0 ? 0.15 * (ease(t, 0.386, 0.415) - ease(t, 0.485, 0.585)) : 0;
  const a = PI * ease(t, start + 0.058, start + 0.115) - flex;
  const shoulder: Point = [side * h, 0, 0];
  const peak: Point = [0, h * cos(PI * press), -h * sin(PI * press)];
  const wing: Point = [0, -cos(a), face * sin(a)];
  // The edge midpoint is one unit from BOTH free corners. It travels
  // in their bisector plane on a circle of radius h around the shoulder.
  const c = cos(a / 2);
  const r = (2 * h * h * c) / (c * c + h * h);
  const mid: Point =
    tuck > 0
      ? hinge(
          [side / SQRT2, h - 1 / SQRT2, 0],
          bottom,
          shoulder,
          face * side * PI * 0.997 * tuck,
        )
      : [(side * r * c) / h, -r * c, face * r * sin(a / 2)];
  paper.face(center, shoulder, bottom, -0.13);
  paper.face(peak, shoulder, center, -0.04);
  paper.face(shoulder, mid, bottom, -0.15);
  paper.face(shoulder, mid, wing, -0.07);
  paper.face(center, shoulder, wing, 0.035);
  paper.line(peak, shoulder);
  paper.line(shoulder, mid);
  paper.line(mid, wing);
  paper.line(mid, bottom);
  paper.line(wing, shoulder, 0.8, 0.55);
  paper.line(shoulder, bottom);
  paper.line(shoulder, center, 0.8, 0.4);
  paper.line(wing, center, 0.6, 0.45);
}

// Where the narrower crease from the split point cuts the three layers.
const elbow = (1 - slope / h) / (1 + slope / h);
const shoulderY = (h - slope) / (1 + slope);
const lip = Math.hypot(1, h) - 1;
const onCrease = (side: number, y: number): Point => [
  side * (1 + y) * slope,
  y,
  0,
];

function narrow(paper: Paper, t: number, side: number, face: number) {
  const start = face === 1 ? 0.585 : 0.609;
  const top: Point = [0, 1, 0];
  const b = onCrease(side, elbow),
    g = onCrease(side, shoulderY),
    d = onCrease(side, 0);
  const k = hinge(
    [side * h, 0, 0],
    bottom,
    b,
    side * face * PI * ease(t, start, start + 0.057),
  );
  paper.face(apex, g, bottom, -0.14);
  paper.face(apex, g, center, -0.09);
  paper.face(center, g, d, -0.13);
  paper.face(g, d, k, -0.17);
  paper.face(g, bottom, k, -0.12);
  paper.face(d, k, bottom, -0.03);
  paper.face(center, d, bottom, -0.08);
  paper.face(center, b, top, 0.035);
  paper.face(center, d, b, 0.035);
  paper.face(d, k, b, -0.06);
  paper.line(apex, g);
  paper.line(bottom, k);
  paper.line(k, b);
  paper.line(b, top);
  paper.line(center, top, 0.7, 0.45);
  paper.line(d, k, 0.8, 0.65);
  paper.line(b, bottom);
  paper.line(center, bottom);
}

export function crane(t: number) {
  const closed = ease(t, 0.16, 0.3);
  const petaled = ease(t, 0.358, 0.415);
  const spread = ease(t, 0.865, 1);
  const paper = new Paper(
    "teal",
    mix(0.06, 0.35, closed) -
      PI +
      (PI - 0.66) * ease(t, 0.411, 0.49) -
      0.205 * spread,
    mix(1.31, 0.22, closed) + 0.35 * spread,
    0.328 +
      0.095 * closed -
      0.042 * petaled -
      0.018 * sin(petaled * PI) +
      0.042 * spread,
    -h + (SQRT2 / 2) * closed - ((1 - h) / 2) * petaled - 0.17 * spread,
    1 + 0.32 * spread,
  );
  if (t < 0.3) square(paper, t);
  else
    for (const side of sides)
      for (const face of sides) {
        if (t < 0.585) petal(paper, t, side, face);
        else if (t < 0.668) narrow(paper, t, side, face);
        else finish(paper, t, side, face);
      }
  return paper;
}

// Inside reverse folds. The two faces separate along the crease, the tip
// swings through the pocket and the layers close on the opposite side.
function finish(paper: Paper, t: number, side: number, face: number) {
  const neck = side < 0;
  const start = neck ? 0.762 : 0.729;
  const flip = ease(t, start, start + 0.07);
  const angle = neck ? 0.82 : 0.57;
  const alpha = (PI / 2 + angle) * flip;
  const open = ease(t, 0.907, 1);
  const spread = ease(t, 0.863, 0.99);
  const base = -0.058 * open;
  const thickness = face * 0.005 * ease(t, 0.668, 0.73);
  const bevel = tan((PI / 2 - angle) / 2);
  const width = slope / (1 + slope * bevel);
  const crease: Point = [side * width, -width * bevel, 0];
  const precrease =
    side * PI * 0.985 * (ease(t, 0.669, 0.699) - ease(t, 0.699, 0.729));
  const f: Point = [0, base, 0];
  // Local coordinates along the leg and across its doubled edge.
  function leg(length: number, width = 0, depth = 0): Point {
    if (precrease)
      return hinge([side * width, -length, 0], center, crease, precrease);
    return [
      side * (length * sin(alpha) + width * cos(alpha)),
      base - length * cos(alpha) + width * sin(alpha),
      depth * face,
    ];
  }
  const knee = leg(
    width * bevel,
    width * cos(PI * flip),
    width * sin(PI * flip) + 0.04 * flip,
  );
  const tip = leg(1);
  const collar = leg(0.44);
  const seam = between(knee, tip, 0.42);
  seam[2] += face * 0.007 * flip;
  if (neck) {
    const fold = ease(t, 0.832, 0.893);
    const bend = 1.56;
    const reach = 0.305;
    const run = 1 / tan(bend / 2);
    const half = (reach * slope) / (1 + slope * run);
    const crown = leg(1 - reach);
    const bill = leg(
      1 - reach + reach * cos(bend * fold),
      -reach * sin(bend * fold),
    );
    const a = bend * fold;
    const across = half * cos(PI * flip) * cos(PI * fold);
    const chin = leg(
      1 - reach + half * run * cos(a) + across * sin(a),
      -half * run * sin(a) + across * cos(a),
      half * (sin(PI * fold) + sin(PI * flip)) + 0.012 * flip,
    );
    paper.face(crown, chin, bill, -0.125);
    paper.face(collar, crown, chin, 0.05);
    paper.face(collar, seam, chin, 0.042);
    paper.line(crown, bill);
    paper.line(chin, bill);
    paper.line(crown, chin);
    paper.line(crown, collar);
    paper.line(chin, seam);
    paper.hatch(chin, crown, bill, 9, 0.63 * fold);
  } else {
    paper.face(collar, seam, tip, 0.03);
    paper.line(collar, tip);
    paper.line(seam, tip);
  }
  paper.face(f, knee, seam, -0.03);
  paper.face(f, collar, seam, 0.016);
  paper.line(f, collar);
  paper.line(knee, seam);
  paper.line(knee, f);
  paper.hatch(knee, seam, f, 18, 0.8 * flip);

  // The lower layers remain tucked under the wing while its root opens
  // into a tent. The outer edge changes direction at the second bisector.
  const peak: Point = [0, h - 0.062 * open, 0];
  const g: Point = [
    side * (h - shoulderY),
    shoulderY - 0.108 * open,
    face * 0.047 * open,
  ];
  const root: Point = [0, lip - 0.071 * open, face * 0.204 * open + thickness];
  const foot: Point = [
    side * slope,
    -0.111 * open,
    face * 0.093 * open + thickness,
  ];
  const joint: Point = [
    side * slope * (1 + lip),
    root[1],
    face * 0.128 * open + thickness,
  ];
  const keel: Point = [0, -0.178 * open, face * 0.112 * open + thickness];
  paper.face(peak, f, g, -0.15);
  paper.face(peak, root, g, 0.02);
  paper.face(g, root, joint, -0.09);
  paper.face(f, knee, g, -0.2);
  paper.face(knee, g, foot, -0.12);
  paper.face(f, foot, keel, -0.04);
  paper.face(f, foot, knee, -0.17);
  paper.face(root, keel, foot, -0.06);
  paper.face(root, joint, foot, -0.16);
  paper.line(peak, root);
  paper.line(peak, g);
  paper.line(keel, foot);
  paper.line(foot, joint);
  paper.line(root, keel);
  paper.line(g, knee);
  paper.hatch(foot, keel, root, 16, 0.67 * flip);

  const rotation = 1.407 * spread;
  function feather(x: number, y: number, ridge = 0): Point {
    return [
      x,
      root[1] + (y - lip) * cos(rotation) + ridge * sin(rotation),
      root[2] + face * ((y - lip) * sin(rotation) - ridge * cos(rotation)),
    ];
  }
  const wing = feather(0, 1);
  const b = feather(side * slope * (1 + elbow), elbow, 0.012 * spread);
  const spine = feather(0, elbow, 0.079 * spread);
  paper.face(root, joint, b, -0.038);
  paper.face(root, b, spine, 0.015);
  paper.face(spine, b, wing, 0.035);
  paper.line(joint, b);
  paper.line(wing, b);
  paper.line(root, spine, 0.75, 0.6);
  paper.line(spine, wing, 0.72, 0.47);
  paper.line(root, b, 0.74, 0.54);
  paper.hatch(b, joint, root, 22, 0.72 * flip);
  paper.hatch(wing, b, spine, 24, 0.36 * flip);
}
