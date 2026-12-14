import { wings } from "../../content/museum";
export const R = 1100,
  ZD = 3400,
  FRONT = ZD + 3600,
  START = ZD + 3300,
  TILE = 300,
  P = 1100,
  FLOOR = 330,
  WALLH = 900;
export const r2 = (n: number) => Math.round(n * 100) / 100;
export const radians = (a: number) => (a * Math.PI) / 180;
export const clamp = (n: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, n));
export function smooth(from: number, to: number, p: number) {
  const t = clamp((p - from) / (to - from));
  return t * t * (3 - 2 * t);
}
export function pos(a: number, r: number) {
  return {
    x: -r * Math.cos(radians(a)),
    z: -r * Math.sin(radians(a)),
    ry: 90 - a,
  };
}
export function restD() {
  const halfFov = Math.atan(innerWidth / (2 * P));
  const outer = radians(38);
  const distance =
    (R * Math.cos(outer)) / Math.tan(0.86 * halfFov) - R * Math.sin(outer);
  return clamp(distance, 900, ZD - 300) - P;
}

export const throughD = 150 - P - (R - 4);

// PCHIP uses a weighted harmonic mean at each interior knot.
function slope(a: number, b: number, h: number, k: number) {
  if (a * b <= 0) return 0;
  return (3 * (h + k)) / ((2 * k + h) / a + (k + 2 * h) / b);
}
function cubic(
  t: number,
  h: number,
  start: number,
  end: number,
  m0: number,
  m1: number,
) {
  return (
    start +
    (end - start) * t * t * (3 - 2 * t) +
    h * t * (1 - t) * ((1 - t) * m0 - t * m1)
  );
}
export function zoomD(v: number, rest: number) {
  const start = START - P,
    front = ZD + 650 - P,
    gate = ZD + 150 - P;
  if (v <= 200) return start;
  if (v >= 700) return rest;
  const a = (front - start) / 270,
    b = (gate - front) / 120,
    c = (rest - gate) / 110;
  const m1 = slope(a, b, 270, 120),
    m2 = slope(b, c, 120, 110);
  if (v < 470) return cubic((v - 200) / 270, 270, start, front, 0, m1);
  if (v < 590) return cubic((v - 470) / 120, 120, front, gate, m1, m2);
  return cubic((v - 590) / 110, 110, gate, rest, m2, 0);
}
export type View = { d: number; yaw: number; x: number; y: number };
export function viewAt(v: number, reduced: boolean): View {
  const rest = restD();
  const exit = reduced ? 0 : smooth(830, 884, v);
  return {
    d: reduced ? rest : zoomD(v, rest) + (throughD - rest) * exit,
    y: -110 * exit,
    x: 0,
    yaw: 0,
  };
}
export function wingView(i: number, walking = false): View {
  const narrow = innerWidth < 760;
  return {
    yaw: wings[i].angle - 90,
    d: walking
      ? throughD
      : clamp(
          (640 * P) / ((narrow ? 0.46 : 0.64) * innerHeight) - R,
          -400,
          1900,
        ),
    x: walking || narrow ? 0 : -innerWidth * 0.13,
    y: walking ? -60 : narrow ? -innerHeight * 0.14 : 0,
  };
}
export function camera({ d, x, y, yaw }: View) {
  return `translate3d(${r2(x)}px, ${r2(y)}px, ${r2(-d)}px) rotateY(${r2(yaw)}deg)`;
}
