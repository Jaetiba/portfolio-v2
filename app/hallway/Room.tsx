import { memo, useEffect, useRef, type RefObject } from "react";
import { wings } from "../../content/museum";
import { WingVisual, wingDrawings } from "../WingCards";
import AntiqueFrame from "../AntiqueFrame";

import Corridor, { Shade } from "./Corridor";
import { place, segments } from "./surfaces";
import { R, WALLH } from "./geometry";
import s from "./hallway.module.css";

const Architecture = memo(function Architecture() {
  return (
    <>
      {segments.map((style, i) => (
        <div key={i} data-behind aria-hidden className={s.seg} style={style}>
          <Shade />
        </div>
      ))}
      <Corridor />
      <div
        data-behind
        className={s.text}
        style={place(90, R - 4, 640, 330, -200)}
      >
        <span className="label">Wall text</span>
        <h2>
          Nifemi Adetiba designs fintech and SaaS products, and builds them too.
        </h2>
        <p>
          Four doorways, four problems: refunds that take too long, agents
          nobody can verify, changes you can&apos;t see in a pull request, and
          three apps taken apart.
        </p>
        <Shade />
      </div>
      <div data-behind className={s.far} style={place(90, R - 4, 300, 520)}>
        <span className="label">Keep scrolling</span>
        <strong>Behind the scenes</strong>
        <span className={s.arch} />
        <small>Scratch pad, letters, café</small>
        <Shade />
      </div>
    </>
  );
});

type RoomProps = {
  mount: (node: HTMLDivElement | null) => void;
  doors: RefObject<(HTMLButtonElement | null)[]>;
  focus: number | null;
  active: number;
  live: boolean;
  playing: boolean;
  reduced: boolean;
  look: (index: number) => void;
  enter: (index: number) => void;
};

export default function Room({
  mount,
  doors,
  focus,
  active,
  live,
  playing,
  reduced,
  look,
  enter: walkIn,
}: RoomProps) {
  const pointer = useRef<number | null>(null);
  const tapped = useRef<number | null>(null);
  useEffect(() => {
    if (!live) tapped.current = null;
  }, [live]);
  return (
    <div ref={mount} className={s.room} inert={!live}>
      <Architecture />
      {wings.map(({ angle }, i) => (
        <div
          key={angle}
          data-behind
          aria-hidden
          className={focus === i ? s.spot + " " + s.on : s.spot}
          style={place(angle, R - 8, 560, WALLH)}
        />
      ))}
      {wings.map((w, i) => (
        <button
          data-behind
          key={w.slug}
          ref={(node) => {
            doors.current[i] = node;
          }}
          className={s.door}
          style={place(w.angle, R - 4, 300, 660)}
          aria-label={`Wing ${w.number}, ${w.title}. ${w.kind}`}
          aria-expanded={focus === i}
          aria-controls="plaque"
          onPointerDown={(e) => {
            pointer.current =
              e.pointerType === "mouse"
                ? focus
                : tapped.current === i
                  ? focus
                  : null;
            tapped.current = i;
          }}
          onFocus={(e) => {
            if (live && e.currentTarget.matches(":focus-visible")) look(i);
          }}
          onClick={(e) => {
            if (!live) return;
            const enter = e.detail === 0 ? focus === i : pointer.current === i;
            if (enter) walkIn(i);
            else {
              look(i);
              pointer.current = i;
            }
          }}
        >
          <span className={s.sign}>
            <span className="label">Wing {w.number}</span>
            <strong>{w.title}</strong>
          </span>
          <span className={s.arch}>
            <AntiqueFrame variant={i % 2 === 0 ? "silver" : "ebony"}>
              <span
                className={s.art}
                data-dim={active !== i}
                data-light={i % 2 === 1}
              >
                <WingVisual
                  draw={wingDrawings[i][1]}
                  play={active === i && playing}
                  reduced={reduced}
                />
              </span>
            </AntiqueFrame>
          </span>
          <Shade />
        </button>
      ))}
    </div>
  );
}
