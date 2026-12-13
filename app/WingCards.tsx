import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { svgRoot, retour, zenvyra, looksie, teardowns } from "./wingAnimations";
import s from "./nav.module.css";

const wings = [
  ["Retour", retour],
  ["Zenvyra", zenvyra],
  ["Looksie", looksie],
  ["Teardowns", teardowns],
] as const;

function WingVisual({
  draw,
  play,
  reduced,
}: {
  draw: (svg: SVGSVGElement) => gsap.core.Timeline;
  play: boolean;
  reduced: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  useLayoutEffect(() => {
    const root = svgRoot();
    host.current!.appendChild(root);
    const context = gsap.context(() => {
      timeline.current = draw(root).progress(0.62).pause();
    }, root);
    return () => {
      context.revert();
      root.remove();
      timeline.current = null;
    };
  }, [draw]);

  useLayoutEffect(() => {
    const animation = timeline.current!;
    if (reduced) animation.pause().progress(0.62);
    else if (play) animation.play();
    else animation.pause();
  }, [play, reduced]);

  return <div ref={host} className={s.visual} aria-hidden="true" />;
}

export default function WingCards({
  open,
  visitWing,
}: {
  open: boolean;
  visitWing: () => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const grid = row.current!;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(grid);
    const touch = matchMedia("(hover: none)");
    const cards = Array.from(grid.children);
    const inBand = new Set<Element>();
    function nearest() {
      if (!touch.matches || !inBand.size) return;
      const distance = (card: Element) => {
        const box = card.getBoundingClientRect();
        return Math.abs(box.top + box.height / 2 - innerHeight / 2);
      };
      const closest = Array.from(inBand).sort(
        (a, b) => distance(a) - distance(b),
      )[0];
      setActive(cards.indexOf(closest));
    }
    const center = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target);
          else inBand.delete(entry.target);
        }
        nearest();
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    cards.forEach((card) => center.observe(card));
    const menu = grid.closest("nav")!;
    menu.addEventListener("scroll", nearest, { passive: true });
    return () => {
      observer.disconnect();
      center.disconnect();
      menu.removeEventListener("scroll", nearest);
      setVisible(false);
    };
  }, [open]);

  return (
    <div ref={row} className={s.posters}>
      {wings.map(([name, draw], i) => (
        <div key={name} className={s.slot}>
          <a
            href="#hallway"
            className={s.poster}
            data-active={active === i}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") setActive(i);
            }}
            onFocus={() => setActive(i)}
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              visitWing();
            }}
          >
            <span className="label">Wing 0{i + 1}</span>
            <WingVisual
              draw={draw}
              play={open && visible && active === i}
              reduced={reduced}
            />
            <strong>{name}</strong>
            <span className={s.arrow} aria-hidden="true">
              <ArrowUpRight size={22} />
              <ArrowUpRight size={22} />
            </span>
          </a>
        </div>
      ))}
    </div>
  );
}
