import AntiqueFrame from "../AntiqueFrame";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ChevronsLeftRight, Image as ImageIcon } from "lucide-react";
import type { Exhibit as Piece } from "../../content/museum";
import { WingVisual, wingDrawings } from "../WingCards";
import s from "./gallery.module.css";

function Compare({ piece }: { piece: Extract<Piece, { type: "compare" }> }) {
  const [value, setValue] = useState(50);
  return (
    <span className={s.compare}>
      <Image
        fill
        sizes="300px"
        alt={"After · " + piece.title}
        src={"/exhibits/" + piece.after + ".webp"}
      />
      <Image
        fill
        sizes="300px"
        alt={"Before · " + piece.title}
        src={"/exhibits/" + piece.before + ".webp"}
        style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}
      />
      <span style={{ left: value + "%" }}>
        <ChevronsLeftRight aria-hidden />
      </span>
      <input
        type="range"
        aria-label="Before and after"
        min="0"
        max="100"
        value={value}
        aria-valuetext={value + "% before"}
        onChange={(e) => setValue(e.target.valueAsNumber)}
      />
    </span>
  );
}

export default function Exhibit({
  piece,
  meta,
  priority = false,
}: {
  piece: Piece;
  meta: string;
  priority?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const reduced = !!useReducedMotion();
  useEffect(() => {
    if (piece.type !== "live") return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [piece]);
  return (
    <figure className={s.exhibit} ref={ref}>
      <AntiqueFrame
        variant={
          (piece.type === "image" && piece.src === "retour") ||
          (piece.type === "live" && piece.wing % 2 === 0)
            ? "silver"
            : "ebony"
        }
      >
        <span className={s.mat} data-live={piece.type === "live"}>
          {piece.type === "image" && (
            <span className={s.image}>
              <Image
                fill
                priority={priority}
                sizes="(max-width:760px) 76vw, 520px"
                alt={piece.title}
                src={"/exhibits/" + piece.src + ".webp"}
              />
            </span>
          )}
          {piece.type === "compare" && <Compare piece={piece} />}
          {piece.type === "live" && (
            <WingVisual
              draw={wingDrawings[piece.wing][1]}
              play={visible}
              reduced={reduced}
            />
          )}
          {piece.type === "video" && (
            <video
              controls
              preload="metadata"
              src={piece.src}
              aria-label={piece.title}
            />
          )}
          {piece.type === "todo" && (
            <span className={s.todo}>
              <ImageIcon aria-hidden />
              TODO · {piece.title}
            </span>
          )}
        </span>
      </AntiqueFrame>
      <figcaption>
        <strong>{piece.title}</strong>Nifemi Adetiba · {meta}
      </figcaption>
    </figure>
  );
}
