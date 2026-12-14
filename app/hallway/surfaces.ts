import { TILE, ZD, FRONT, FLOOR, R, WALLH, pos, radians, r2 } from "./geometry";

export function place(
  a: number,
  r: number,
  width: number,
  height: number,
  bottom = FLOOR,
) {
  const { x, z, ry } = pos(a, r);
  // A flat sign on a curved wall needs clearance at its outer corners.
  const clearance =
    r === R ? 0 : Math.max(0, r - Math.sqrt(R * R - (width / 2) ** 2) + 2);
  return {
    width: `${r2(width)}px`,
    height: `${r2(height)}px`,
    transform: `translate3d(${r2(x - width / 2)}px,${r2(bottom - height)}px,${r2(z)}px) rotateY(${r2(ry)}deg) translateZ(${r2(clearance)}px)`,
  };
}
const cove =
  "linear-gradient(rgb(87 85 79/.55), rgb(87 85 79/.18) 7%, transparent 18%)";
const stone =
  "linear-gradient(#cfcdc7,#efeeeb 28%,#f1f0ed 70%,#e2e0db 94%,#cfcdc7 96.4%,#cfcdc7 100%)";
const skirt =
  "linear-gradient(transparent 96.25%,rgb(87 85 79/.2) 96.4%,#cfcdc7 96.5%)";
export const segments = Array.from({ length: 37 }, (_, i) => {
  const a = i * 5;
  const shade = r2(0.03 + 0.1 * (1 - Math.sin(radians(a))));
  return {
    ...place(a, R, 2 * R * Math.sin(radians(2.5)) + 2, WALLH),
    backgroundImage: [
      cove,
      skirt,
      `linear-gradient(rgb(87 85 79/${shade}),rgb(87 85 79/${shade}))`,
      stone,
    ].join(","),
  };
});
export const wallFinish = [cove, skirt, stone].join(",");
const width = 2 * R + 40;
const strips = [30, 70].map(
  (x) =>
    `linear-gradient(90deg,transparent calc(${x}% - 45px),rgb(250 250 248/.4) calc(${x}% - 10px),var(--paper) calc(${x}% - 9px) calc(${x}% + 9px),rgb(250 250 248/.4) calc(${x}% + 10px),transparent calc(${x}% + 45px))`,
);

function plane(
  y: number,
  angle: number,
  from: number,
  to: number,
  x: number,
  w: number,
) {
  const depth = to - from + 1;
  return {
    width: `${w + 1}px`,
    height: `${depth}px`,
    transform: `translate3d(${x - width / 2}px,${y - depth / 2}px,${(from + to) / 2}px) rotateX(${angle}deg)`,
  };
}

// Split the surfaces transversely near the wings so a turn can cull individual corners.
function tiles(from: number, to: number) {
  const depth = FRONT + R;
  const count = from < 1200 ? 8 : 1;
  const w = width / count;
  const planes = Array.from({ length: count }, (_, i) => {
    const x = i * w;
    const floor = {
      ...plane(FLOOR, 90, from, to, x, w),
      backgroundImage: [
        `radial-gradient(ellipse ${r2(1.15 * R)}px ${r2(0.95 * R)}px at ${width / 2 - x}px ${-from - 250}px,rgba(255,252,242,.32),transparent)`,
        "linear-gradient(transparent, rgb(87 85 79/.22))",
        "radial-gradient(circle,rgba(87,85,79,.26) 1.4px,transparent 1.9px)",
      ].join(","),
      backgroundSize: `auto,100% ${depth}px,30px 30px`,
      backgroundPosition: `0 0,0 ${-R - from}px,${-x % 30}px ${(-R - from) % 30}px`,
      backgroundColor: "var(--pad)",
    };
    const ceiling = {
      ...plane(FLOOR - WALLH, -90, from, to, x, w),
      backgroundColor: "#e6e4df",
      backgroundImage: [
        ...strips,
        "radial-gradient(ellipse 56% 25% at 50% 94%,rgb(250 250 248/.9),transparent)",
        "linear-gradient(90deg,rgb(87 85 79/.15),transparent 18% 82%,rgb(87 85 79/.15))",
        "linear-gradient(rgb(87 85 79/.22),transparent 82%)",
      ].join(","),
      backgroundSize: `${width}px ${depth}px`,
      backgroundPosition: `${-x}px ${to - FRONT}px`,
    };
    return [floor, ceiling];
  }).flat();
  const length = to - from + 1;
  const sides =
    from < 0
      ? []
      : [-1, 1].map((side) => ({
          width: `${length}px`,
          height: `${WALLH}px`,
          transform: `translate3d(${side * R - length / 2}px,${FLOOR - WALLH}px,${(from + to) / 2}px) rotateY(${-90 * side}deg)`,
          backgroundImage: [
            cove,
            skirt,
            "repeating-linear-gradient(90deg,rgb(87 85 79/.12) 0 1px,transparent 1px 760px)",
            `linear-gradient(to ${side < 0 ? "left" : "right"},rgb(87 85 79/.13),rgb(87 85 79/.25))`,
            stone,
          ].join(","),
          backgroundSize: `${FRONT}px 100%`,
          backgroundPosition: `${side < 0 ? to - FRONT : -from}px 0`,
        }));
  return [...planes, ...sides].map((style) => ({ style, behind: from < ZD }));
}
function stretch(from: number, to: number) {
  return Array.from({ length: Math.ceil((to - from) / TILE) }, (_, i) =>
    tiles(from + i * TILE, Math.min(to, from + (i + 1) * TILE)),
  ).flat();
}
export const corridor = [
  ...stretch(-R, 0),
  ...stretch(0, ZD),
  ...stretch(ZD, FRONT),
];
