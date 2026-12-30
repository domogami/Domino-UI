import { sketchWash, sketchLines } from "./sketch";
import {
  clamp,
  mix,
  type Paper,
  type Finish,
  type Point,
  type Stock,
} from "./paper";

// Shadow, midtone and lit fibers. Keep a little of the ink in every shadow.
const inks: Record<Stock, [Point, Point, Point]> = {
  blush: [
    [107, 30, 55],
    [219, 85, 102],
    [255, 218, 202],
  ],
  teal: [
    [10, 57, 64],
    [20, 146, 139],
    [178, 228, 206],
  ],
  sage: [
    [38, 72, 58],
    [98, 147, 91],
    [221, 228, 152],
  ],
};

const washi: [Point, Point, Point] = [
  [23, 47, 58],
  [72, 125, 135],
  [229, 247, 228],
];

// Both models can reuse the same scratch space between synchronous draws.
// Retain just the small working buffers, never large stills or export images.
let scratch: { image: ImageData; depth: Float32Array } | undefined;

function buffers(ctx: CanvasRenderingContext2D, size: number) {
  if (scratch?.image.width === size) {
    scratch.image.data.fill(0);
    return scratch;
  }
  const frame = {
    image: ctx.createImageData(size, size),
    depth: new Float32Array(size * size),
  };
  if (size <= 320) scratch = frame;
  return frame;
}

// A depth buffer lets thin sheets pass in front of one another even when
// their centers sort in the opposite order. No WebGL context per ornament.
export function draw(
  ctx: CanvasRenderingContext2D,
  paper: Paper,
  degrees: number,
  finish: Finish = "ink",
) {
  const size = ctx.canvas.width;
  if (!size) return;
  let scale = paper.scale * size;
  const angle = paper.turn + (degrees * Math.PI) / 180;
  const cs = Math.cos(angle),
    sn = Math.sin(angle);
  const ct = Math.cos(paper.tilt),
    st = Math.sin(paper.tilt);
  const project = ([x, y, z]: Point): Point => {
    const depth = z * cs - x * sn;
    return [
      size / 2 + scale * (x * cs + z * sn),
      size / 2 - scale * ((y + paper.lift) * ct - depth * st),
      scale * (y * st + depth * ct),
    ];
  };
  // The open wings foreshorten in three-quarter view. Bring the camera
  // closer only as far as the projected wingtips and beak allow.
  if (paper.zoom > 1) {
    let radius = 0;
    for (const { a, b, c } of paper.faces) {
      for (const point of [a, b, c]) {
        const [x, y] = project(point);
        radius = Math.max(
          radius,
          Math.abs(x - size / 2),
          Math.abs(y - size / 2),
        );
      }
    }
    scale *= Math.min(paper.zoom, (0.47 * size) / radius);
  }
  const { image, depth } = buffers(ctx, size);
  const pixels = image.data;
  depth.fill(-Infinity);
  const sketch = finish === "sketch";
  const natural = finish === "paper";
  const [dark, mid, light] =
    natural && paper.stock === "teal" ? washi : inks[paper.stock];

  // Less reflected light reaches the inner layers. Interpolate at shared
  // corners so the gradient stays attached to the sheet during rotation.
  const bounce = (p: Point) =>
    natural ? Math.min(1, Math.hypot(...p)) * 0.38 - 0.25 : 0;
  for (const face of paper.faces) {
    const [x, y, z] = project(face.a);
    const [x1, y1, z1] = project(face.b);
    const [x2, y2, z2] = project(face.c);
    const ax = x1 - x,
      ay = y1 - y,
      az = z1 - z;
    const bx = x2 - x,
      by = y2 - y,
      bz = z2 - z;
    const nx = ay * bz - az * by,
      ny = az * bx - ax * bz,
      nz = ax * by - ay * bx;
    if (Math.abs(nz) < 0.001) continue;
    const diffuse =
      ((-0.43 * nx - 0.73 * ny + 0.52 * nz) * Math.sign(nz)) /
      Math.hypot(nx, ny, nz);
    const value = clamp(0.47 + diffuse * 0.38 + face.tone);
    const a = value < 0.5 ? dark : mid,
      b = value < 0.5 ? mid : light;
    const tone = value < 0.5 ? 2 * value : 2 * value - 1;
    const red = mix(a[0], b[0], tone),
      green = mix(a[1], b[1], tone),
      blue = mix(a[2], b[2], tone);
    const ambient = bounce(face.a);
    const du = bounce(face.b) - ambient,
      dv = bounce(face.c) - ambient;
    const wash = sketch ? sketchWash(paper, face, value, mid) : null;
    const xMin = Math.max(0, Math.ceil(Math.min(x, x1, x2)));
    const xMax = Math.min(size - 1, Math.floor(Math.max(x, x1, x2)));
    const yMin = Math.max(0, Math.ceil(Math.min(y, y1, y2)));
    const yMax = Math.min(size - 1, Math.floor(Math.max(y, y1, y2)));
    for (let row = yMin; row <= yMax; row++) {
      for (let col = xMin; col <= xMax; col++) {
        const u = ((col - x) * by - (row - y) * bx) / nz;
        const v = ((row - y) * ax - (col - x) * ay) / nz;
        // Include points on shared creases despite floating-point roundoff.
        if (u < -1e-8 || v < -1e-8 || u + v > 1 + 1e-8) continue;
        const d = z + u * az + v * bz;
        const i = row * size + col;
        // Compare at buffer precision so coincident layers have a stable order.
        if (Math.fround(d) < depth[i]) continue;
        depth[i] = d;
        if (wash) {
          wash(pixels, i, u, v);
          continue;
        }
        const light = 1 + ambient + u * du + v * dv;
        pixels[4 * i] = red * light;
        pixels[4 * i + 1] = green * light;
        pixels[4 * i + 2] = blue * light;
        pixels[4 * i + 3] = 255;
      }
    }
  }

  if (sketch) {
    sketchLines(pixels, depth, size, paper.strokes, project);
    ctx.putImageData(image, 0, 0);
    return;
  }

  // Soft contact shade underneath overlapping paper, and a fixed tooth.
  // Keep the grain stable at rest and across frames instead of generating snow.
  let seed = 68;
  const reach = Math.max(1, Math.round(size / 90));
  for (let i = 0; i < depth.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    const d = depth[i];
    if (d === -Infinity) continue;
    let occlusion = 0;
    for (let k = 1; k <= 4; k++) {
      const step = Math.max(
        1,
        Math.round((k - 0.5 + seed / 4294967296) * reach),
      );
      if (depth[i - step * size] > d + step * 1.75) occlusion++;
      if (i % size >= step && depth[i - step] > d + step * 1.75) occlusion++;
    }
    const tooth = seed * (natural ? 3e-9 : 6e-9);
    for (let j = i * 4; j < i * 4 + 3; j++) {
      pixels[j] = pixels[j] * (1 - occlusion * 0.04) + tooth;
    }
  }

  // A lightly wavering pen follows the 3D creases. Test depth along the
  // stroke as well, so hidden folds never show through the front of a petal.
  const pen = Math.max(1.1, size / 310);
  for (const stroke of paper.strokes) {
    if (stroke.sketchInk || (natural && stroke.pencil) || stroke.opacity <= 0)
      continue;
    const [x, y, z] = project(stroke.a);
    const [x1, y1, z1] = project(stroke.b);
    const dx = x1 - x,
      dy = y1 - y;
    const length = Math.hypot(dx, dy);
    if (length < 0.5) continue;
    const radius = pen * stroke.weight * (natural ? 0.41 : 0.6);
    for (let k = 0; k < length; k++) {
      const t = k / length;
      const wobble = natural ? 0 : radius * Math.sin(t * 9) * 0.36;
      const cx = x + dx * t - (wobble * dy) / length;
      const cy = y + dy * t + (wobble * dx) / length;
      const d = mix(z, z1, t);
      for (let row = Math.floor(cy - radius); row <= cy + radius + 1; row++) {
        if (row < 0 || row >= size) continue;
        for (let col = Math.floor(cx - radius); col <= cx + radius + 1; col++) {
          if (col < 0 || col >= size) continue;
          const i = row * size + col;
          if (depth[i] > d + pen * 1.6) continue;
          const distance = (col - cx) ** 2 + (row - cy) ** 2;
          if (distance >= (radius + 0.6) ** 2) continue;
          const coverage = clamp(radius + 0.6 - Math.sqrt(distance));
          const alpha = coverage * stroke.opacity * 0.65;
          if (natural) {
            // A hairline of light on the raised edge and shade below it.
            if (depth[i] === -Infinity) continue;
            const back = (col - cx) * dy - (row - cy) * dx;
            const lift = back * (dy - dx) > 0 ? -0.33 : 0.34;
            for (let j = 0; j < 3; j++) pixels[4 * i + j] += 170 * lift * alpha;
            continue;
          }
          for (let j = 0; j < 3; j++) {
            pixels[4 * i + j] = mix(pixels[4 * i + j], dark[j] * 0.65, alpha);
          }
          pixels[4 * i + 3] = Math.max(pixels[4 * i + 3], alpha * 255);
        }
      }
    }
  }
  ctx.putImageData(image, 0, 0);
}
