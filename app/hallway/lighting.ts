import { P, ZD, r2, radians, smooth, type View } from "./geometry";

function opacity(nodes: HTMLElement[]) {
  let previous = -1;
  return (amount: number) => {
    const value = r2(amount);
    if (value === previous) return;
    previous = value;
    for (const node of nodes) node.style.opacity = String(value);
  };
}

// Only the horizontal corners affect depth. The camera has no pitch.
function bounds(node: HTMLElement) {
  const matrix = new DOMMatrix(node.style.transform);
  const width = parseFloat(node.style.width);
  const cx = matrix.m41 + width / 2;
  const cz = matrix.m43;
  const dx = (matrix.m11 * width) / 2;
  const dz = (matrix.m13 * width) / 2;
  const span = (Math.abs(matrix.m23) * parseFloat(node.style.height)) / 2;
  return {
    node,
    gate: node.hasAttribute("data-gate"),
    limit: node.hasAttribute("data-tile") ? P - 60 : P - 40,
    cx,
    cz,
    dx,
    dz,
    span,
    visible: true,
  };
}
function projection(view: View) {
  const angle = radians(view.yaw);
  const sin = Math.sin(angle),
    cos = Math.cos(angle);
  return ({ cx, cz, dx, dz, span, limit }: ReturnType<typeof bounds>) =>
    cz * cos -
      cx * sin +
      Math.abs(dz * cos - dx * sin) +
      span * Math.abs(cos) -
      view.d <
    limit;
}
export function prepareCorridor(room: HTMLDivElement) {
  const shade = (zone: string) =>
    opacity(
      Array.from(room.querySelectorAll<HTMLElement>(`[data-shade="${zone}"]`)),
    );
  const hall = shade("hall"),
    wall = shade("wall"),
    leaves = shade("leaf"),
    round = shade("room");
  const glow = opacity([room.querySelector<HTMLElement>("[data-glow]")!]);
  const objects = Array.from(
    room.querySelectorAll<HTMLElement>("[data-tile],[data-behind],[data-gate]"),
    bounds,
  );
  let lastBehind = -1,
    lastAngle = -1,
    lastSeam = -1;
  function lights(v: number, reduced: boolean) {
    const rev = reduced ? 1 : smooth(140, 240, v);
    const near = reduced ? 1 : smooth(250, 530, v);
    const up = reduced ? 1 : smooth(590, 720, v);
    const open = reduced ? 1 : smooth(470, 590, v);
    const shade = 1 - rev * (0.6 + 0.4 * near);
    hall(1 - rev * (0.82 + 0.18 * up));
    wall(shade);
    leaves(0.85 * shade);
    round(1 - up);
    const behind = r2(1 - up);
    if (behind !== lastBehind) {
      room.style.setProperty("--behind", String(behind));
      lastBehind = behind;
    }
    glow(rev * near);
    const angle = r2(96 * open),
      seam = r2((1 - open) * rev);
    if (angle !== lastAngle) {
      room.toggleAttribute("data-open", open > 0);
      room.style.setProperty("--swing", angle + "deg");
      lastAngle = angle;
    }
    if (seam !== lastSeam) {
      room.style.setProperty("--seam", String(seam));
      lastSeam = seam;
    }
  }
  function cull(view: View, other?: View) {
    const safe = projection(view),
      alsoSafe = other && projection(other);
    const nearest = Math.min(view.d, other?.d ?? view.d) + P;
    room.toggleAttribute("data-past", nearest < ZD + 90);
    for (const object of objects) {
      const visible =
        (!object.gate || nearest > ZD + 40) &&
        safe(object) &&
        (!alsoSafe || alsoSafe(object));
      if (object.visible !== visible) {
        object.node.style.visibility = visible ? "" : "hidden";
        object.visible = visible;
      }
    }
  }
  return { lights, cull };
}
