import {
  clamp,
  mix,
  type Point,
  type Stroke,
  type Paper,
  type Face,
} from "./paper";

// Use the same pencil marks on every pass through the fold. Long runs of
// pigment alternate with little skips where the tooth catches the pencil.
const grain = new Float32Array(1024);
let seed = 73;
for (let i = 0; i < grain.length; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
  grain[i] = seed / 2147483648;
}

// Project pencil strokes in object space. The color stays
// on the same part of a wing as the viewer turns the model.
function pencil([x, y, z]: Point) {
  return (0.72 * x + 0.66 * y - 0.44 * z) * 190;
}
function pigment(row: number, noise: number) {
  const broad = grain[(row >> 3) & 1023];
  const streak = grain[(Math.floor(row) * 41) & 1023];
  return (
    0.96 +
    broad * 0.085 +
    streak * 0.145 +
    noise * 0.115 -
    (noise > 0.85 ? 0.27 : 0)
  );
}

const teal: Point = [5, 124, 124];
const raspberry: Point = [194, 48, 79];
const weights = { ochre: 0.93, floral: 0.69, leaf: 0.8, mint: 0.29 };
const ochre: Point = [234, 142, 67];

// Prepare one triangle's pigment and pencil direction. Ease the printed
// details in as the paper opens so the drawing can be scrubbed both ways.
export function sketchWash(
  paper: Paper,
  face: Face,
  light: number,
  mid: Point,
) {
  const base = clamp(0.96 - light);
  const { wash } = face;
  const floral = wash === "floral";
  const strength = paper.washStrength;
  const pencilWeight =
    typeof wash === "string" ? weights[wash] : (wash ?? base);
  const weight = mix(base, pencilWeight, strength);
  const dye =
    paper.stock === "teal" || wash === "leaf" || wash === "mint"
      ? teal
      : paper.stock === "blush"
        ? raspberry
        : mid;
  const stripe = pencil(face.a);
  const stripeU = pencil(face.b) - stripe,
    stripeV = pencil(face.c) - stripe;
  return (pixels: Uint8ClampedArray, i: number, u: number, v: number) => {
    const tooth = Math.imul(i ^ (i >>> 5), 0x9e3779b9) / 2147483648;
    const print = floral
      ? petalPrint(u, v, tooth)
      : wash === "ochre"
        ? ochre
        : undefined;
    const tint = clamp(
      weight * pigment(stripe + stripeU * u + stripeV * v, tooth),
    );
    pixels[4 * i] = mix(
      255,
      print ? mix(dye[0], print[0], strength) : dye[0],
      tint,
    );
    pixels[4 * i + 1] = mix(
      249,
      print ? mix(dye[1], print[1], strength) : dye[1],
      tint,
    );
    pixels[4 * i + 2] = mix(
      229,
      print ? mix(dye[2], print[2], strength) : dye[2],
      tint,
    );
    pixels[4 * i + 3] = 255;
  };
}

const charcoal: Point = [39, 49, 51];

// Pressure, bow and the return stroke vary by crease. Sampling along the
// stroke keeps the variations in place when a wing turns edge-on.
export function sketchLines(
  pixels: Uint8ClampedArray,
  depth: Float32Array,
  size: number,
  strokes: Stroke[],
  project: (p: Point) => Point,
) {
  const pen = Math.max(1.35, size / 222);
  for (const [index, line] of strokes.entries()) {
    if (!line.opacity) continue;
    const [x, y, z] = project(line.a);
    const [x2, y2, z2] = project(line.b);
    const dx = x2 - x,
      dy = y2 - y,
      length = Math.hypot(dx, dy);
    if (length < 1) continue;
    const noise = (i: number) => grain[(index * 43 + i) & 1023];
    const ink = line.sketchInk ?? charcoal;
    const hatch = line.pencil;
    const width = pen * line.weight * (hatch ? 0.46 : 0.57);
    const bow = noise(1) * length * 0.03;
    const phase = noise(2) * Math.PI;
    const long = !line.sketchInk && !hatch && length > size * 0.08;
    const over = long ? 1.35 * pen * (1 + noise(3)) : 0;
    // A broken, lighter retrace ends before the point of the fold.
    for (let pass = 0; pass < (long ? 2 : 1); pass++) {
      const from = pass ? 0.09 * length : -over * 0.55;
      const to = pass ? length * (0.71 + 0.18 * noise(4)) : length + over;
      for (let k = from; k <= to; k++) {
        const t = k / length;
        const d = mix(z, z2, clamp(t));
        const sample = Math.round(y + dy * t) * size + Math.round(x + dx * t);
        if (depth[sample] > d + pen * 1.2) continue;
        const curve = 4 * t * (1 - t) * bow;
        const shift = pass
          ? pen * (noise(6) * 1.4 + Math.sin(t * 4 + phase))
          : 0;
        const wobble =
          curve +
          shift +
          Math.min(width, length * 0.026) *
            (0.48 * Math.sin(11 * t + phase) +
              0.21 * Math.sin(26 * t + phase) +
              0.11 * noise(10 + Math.floor(t * 45)));
        const cx = x + dx * t - (wobble * dy) / length,
          cy = y + dy * t + (wobble * dx) / length;
        const pressure =
          0.94 +
          0.18 * Math.sin(9 * t + phase) +
          0.16 * noise(60 + Math.floor(t * 29));
        const radius = width * pressure * (pass ? 0.52 : 1);
        const opacity = line.opacity * (pass ? 0.28 : hatch ? 0.48 : 0.84);
        for (let row = Math.floor(cy - radius); row <= cy + radius + 1; row++) {
          if (row < 0 || row >= size) continue;
          for (
            let col = Math.floor(cx - radius);
            col <= cx + radius + 1;
            col++
          ) {
            if (col < 0 || col >= size) continue;
            const i = row * size + col;
            if (depth[i] > d + pen * 2.5 + Math.abs(wobble)) continue;
            const coverage = clamp(
              radius + 0.5 - Math.hypot(col - cx, row - cy),
            );
            if (!coverage) continue;
            const a = coverage * opacity;
            const alpha = a + ((1 - a) * pixels[4 * i + 3]) / 255;
            for (let channel = 0; channel < 3; channel++) {
              const j = 4 * i + channel;
              pixels[j] = mix(pixels[j], ink[channel], a / alpha);
            }
            pixels[4 * i + 3] = 255 * alpha;
          }
        }
      }
    }
  }
}

const white: Point = [255, 253, 239];
const pollen: Point = [226, 123, 25];
const petals = [
  [0.036, 0.014],
  [-0.004, 0.039],
  [-0.037, 0.007],
  [-0.021, -0.031],
  [0.025, -0.026],
];

// A tiny block print on the reverse of the wing. Barycentric coordinates
// keep the petals on the paper, even when the two wings trade places.
function petalPrint(u: number, v: number, noise: number) {
  const x = (u - 0.325) * 0.268 + 0.001 * noise;
  const y = (v - 0.256) * 0.65 + 0.0015 * noise;
  if (Math.abs(x) < 0.065 && Math.abs(y) < 0.065) {
    if (x * x + y * y < 0.00025) return pollen;
    for (const [a, b] of petals) {
      if ((x - a) ** 2 + (y - b) ** 2 < 0.000355) return white;
    }
  }
  if (
    (x + 0.051) ** 2 + (y - 0.135) ** 2 < 0.000077 ||
    (x - 0.084) ** 2 + (y + 0.108) ** 2 < 0.000055
  )
    return white;
  if ((Math.abs(x + 0.035) + 0.004) * (Math.abs(y - 0.221) + 0.005) < 0.000138)
    return white;
}
