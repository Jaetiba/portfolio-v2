import { FLOOR, R, WALLH, ZD } from "./geometry";
import { corridor, wallFinish } from "./surfaces";
import s from "./hallway.module.css";

const width = 760,
  height = 700,
  leaf = width / 2;
function gateAt(x: number, y: number, w: number, h: number, z = ZD) {
  return {
    width: `${w}px`,
    height: `${h}px`,
    transform: `translate3d(${x}px,${y}px,${z}px)`,
  };
}
export function Shade({
  zone = "room",
}: {
  zone?: "hall" | "wall" | "leaf" | "room";
}) {
  return <span aria-hidden className={s.shade} data-shade={zone} />;
}

export default function Corridor() {
  return (
    <>
      {corridor.map(({ behind, style }, i) => (
        <div
          key={i}
          aria-hidden
          className={s.tile}
          data-tile=""
          data-behind={behind || undefined}
          style={style}
        >
          <Shade zone={behind ? "room" : "hall"} />
        </div>
      ))}
      {[-R, leaf].map((x) => (
        <div
          aria-hidden
          key={x}
          data-gate=""
          style={{
            ...gateAt(x, FLOOR - WALLH, R - leaf, WALLH),
            backgroundImage: wallFinish,
          }}
        >
          <Shade zone="wall" />
        </div>
      ))}
      <div
        aria-hidden
        data-gate=""
        className={s.lintel}
        style={gateAt(-leaf, FLOOR - WALLH, width, WALLH - height)}
      >
        <span className="label">Selected work · 2026</span>
        <strong>The wings</strong>
        <Shade zone="wall" />
      </div>
      <div
        aria-hidden
        data-gate=""
        className={s.jamb}
        style={gateAt(
          -leaf - 14,
          FLOOR - height - 14,
          width + 28,
          height + 14,
          ZD + 0.5,
        )}
      >
        <Shade zone="wall" />
      </div>
      {[-1, 1].map((side) => (
        <div
          key={side}
          aria-hidden
          data-moving=""
          className={s.leaf}
          style={{
            width: `${leaf}px`,
            height: `${height}px`,
            transform: `translate3d(${side < 0 ? -leaf : 0}px,${FLOOR - height}px,${ZD + 1}px) rotateY(calc(${-side} * var(--swing,0deg)))`,
            transformOrigin: side < 0 ? "left" : "right",
          }}
        >
          <i />
          <i />
          <span style={side < 0 ? { right: "22px" } : { left: "22px" }} />
          <Shade zone="leaf" />
        </div>
      ))}
      <div
        aria-hidden
        data-moving=""
        style={gateAt(-2, FLOOR - height, 4, height, ZD + 2)}
        className={s.seam}
      />
      <div
        aria-hidden
        data-moving=""
        style={gateAt(-width * 1.2, FLOOR - WALLH, width * 2.4, WALLH, ZD + 3)}
        className={s.glow}
        data-glow=""
      />
    </>
  );
}
