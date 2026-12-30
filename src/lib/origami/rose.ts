import { Paper, between, ease, mix, type Point } from "./paper";

const steps = 24;
const tau = 2 * Math.PI;

// Six samples per side. Successive square pleats share their valleys. The
// shorter inner pleats curl first, then the outer lips turn back on themselves.
export function rose(t: number) {
  const twist = ease(t, 0, 0.76);
  const paper = new Paper(
    "blush",
    mix(-0.08, 0.88, twist),
    mix(1.25, 0.81, twist),
    mix(0.32, 0.425, ease(t, 0.27, 0.8)),
    0.04 * twist,
  );
  const start: Point = [0, 0.12 * twist, 0];
  let valley: Point[] = Array(steps).fill(start);
  const open = [1.0, 0.95, 0.96, 1.0];
  for (let layer = 0; layer < 4; layer++) {
    const gather = ease(t, layer * 0.075, 0.49 + layer * 0.085);
    const bloom = ease(t, 0.44 + layer * 0.08, 0.77 + layer * 0.075);
    const radius = [0.3, 0.45, 0.73, 1][layer];
    const rim: Point[] = [];
    const lip: Point[] = [];
    const bottom: Point[] = [];
    const baseY = layer === 0 ? -0.04 : -0.19 - layer * 0.085;
    const root = radius * (0.52 + 0.14 * bloom);
    for (let i = 0; i < steps; i++) {
      const u = (i % 6) / 6;
      const sector = Math.floor(i / 6);
      const flap = layer === 0 ? 0.65 : Math.sin(Math.PI * u);
      const height =
        [0.25, 0.32, 0.23, 0.13][layer] +
        0.05 * Math.sin((i * tau) / steps + layer);
      // Walk each side of the original square at a constant speed.
      const side = (sector * Math.PI) / 2;
      const square = (r: number): Point => [
        r * (Math.cos(side) - (u * 2 - 1) * Math.sin(side)),
        0,
        r * (Math.sin(side) + (u * 2 - 1) * Math.cos(side)),
      ];
      const azimuth = side + ((u - 0.5) * Math.PI) / 2 - layer * 0.76;
      const curl =
        layer === 0 ? 1.72 * azimuth - 0.64 : azimuth + 0.42 + 0.12 * flap;
      const polar = (a: number, r: number, y: number): Point => [
        r * Math.cos(a),
        y,
        r * Math.sin(a),
      ];
      const spread = mix(0.64, open[layer], bloom);
      const edge =
        radius *
        spread *
        (layer === 0
          ? 0.24 + 0.76 * (i / steps)
          : 0.8 + 0.21 * flap + 0.05 * Math.sin(i * 2.1));
      const y =
        layer === 0
          ? height + 0.045 * Math.sin(((i * tau) / steps) * 2)
          : height -
            (1 - flap) * (0.02 + 0.08 * layer) +
            (0.02 + 0.03 * layer) * Math.sin(u * tau) +
            (1 - bloom) * 0.1;
      const crease = polar(curl - 0.12, edge * (1 - 0.1 * bloom), y);
      rim.push(between(square((layer + 0.5) / 4), crease, gather));
      const hem = polar(curl, edge, y - mix(-0.045, 0.052, bloom) * flap);
      lip.push(between(square((layer + 0.67) / 4), hem, gather));
      bottom.push(
        between(
          square((layer + 1) / 4),
          polar(azimuth + 0.18, root, baseY + 0.07 * flap),
          gather,
        ),
      );
    }
    for (let i = 0; i < steps; i++) {
      const j = (i + 1) % steps;
      const tone = (layer === 0 ? -0.23 : (layer - 1.5) * 0.055) * gather;
      const pleat = (a: Point[], b: Point[], shade: number) => {
        paper.face(a[i], a[j], b[i], tone + shade * gather);
        paper.face(b[i], a[j], b[j], tone + shade * gather);
      };
      pleat(valley, rim, -0.025);
      pleat(rim, lip, layer ? 0.08 : 0.33);
      pleat(lip, bottom, -0.14);
      paper.line(rim[i], rim[j], 0.85, 0.1 + 0.66 * gather);
      paper.line(lip[i], lip[j], 0.82, 0.04 + 0.64 * gather);
      paper.line(
        bottom[i],
        bottom[j],
        layer === 3 ? 1 : 0.6,
        layer === 3 ? 0.85 : 0.21,
      );
      if (i % 6 === 0 && layer > 0) {
        paper.line(valley[i], rim[i], 0.8, 0.34);
        paper.line(lip[i], bottom[i], 0.65, 0.23);
      }
      if (layer > 0) paper.hatch(rim[i], rim[j], valley[j], 5, 0.34 * gather);
    }
    valley = bottom;
  }
  return paper;
}
