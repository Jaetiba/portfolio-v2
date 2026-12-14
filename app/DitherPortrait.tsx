import Image from "next/image";
import { animate, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { renderer } from "./shader";
import s from "./hero.module.css";

export default function DitherPortrait() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const point = useRef({ x: 0.5, y: 0.5 });
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const reveal = useMotionValue(0);

  useEffect(() => {
    const el = canvas.current!,
      image = photo.current!;
    let gpu: ReturnType<typeof renderer>;
    function draw() {
      gpu?.draw(point.current.x, point.current.y, reveal.get());
    }
    function start() {
      if (!image.naturalWidth || gpu) return;
      gpu = renderer(el, image);
      draw();
    }
    function lost(event: Event) {
      event.preventDefault();
      gpu = undefined;
    }
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", start);
    image.addEventListener("load", start);
    if (image.complete) start();
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    window.addEventListener("resize", draw);
    const unsubscribe = reveal.on("change", draw);
    return () => {
      unsubscribe();
      observer.disconnect();
      window.removeEventListener("resize", draw);
      image.removeEventListener("load", start);
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", start);
      gpu?.dispose();
    };
  }, [reveal]);

  useEffect(() => {
    const animation = animate(reveal, open ? 1 : 0, {
      duration: reduced ? 0 : open ? 0.7 : 0.5,
      ease: "easeOut",
    });
    return () => animation.stop();
  }, [open, reduced, reveal]);

  function locate(e: React.PointerEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width,
      y = (e.clientY - rect.top) / rect.height;
    point.current = { x, y };
    Object.assign(ring.current!.style, {
      left: x * 100 + "%",
      top: y * 100 + "%",
    });
  }
  return (
    <button
      className={s.portrait}
      aria-label="Reveal original portrait of Nifemi Adetiba"
      aria-pressed={open}
      onPointerEnter={(e) => {
        locate(e);
        if (e.pointerType === "mouse") setOpen(true);
      }}
      onPointerMove={locate}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setOpen(false);
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) {
          point.current = { x: 0.5, y: 0.5 };
          setOpen(true);
        }
      }}
      onBlur={() => setOpen(false)}
      onClick={() => setOpen((value) => !value)}
    >
      <span className={s.layers}>
        <Image
          className={s.print}
          src="/images/nifemi-dither.png"
          alt=""
          unoptimized
          fill
        />
        <Image
          className={s.photo}
          ref={photo}
          src="/images/nifemi.jpg"
          alt=""
          unoptimized
          fill
          loading="eager"
        />
        <canvas
          ref={canvas}
          role="img"
          aria-label="Portrait of Nifemi Adetiba"
        />
      </span>
      <span ref={ring} className={s.ring} aria-hidden />
    </button>
  );
}
