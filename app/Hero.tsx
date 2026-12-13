import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { motion, useReducedMotion, useTransform } from "framer-motion";
import { ChevronDown } from "lucide-react";
import LiquidPortrait from "./LiquidPortrait";
import { useEntranceProgress } from "./progress";
import s from "./hero.module.css";

function Sweep() {
  const light = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = light.current!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const loop = { ease: "sine.inOut", yoyo: true, repeat: -1 };
      const tweens = [
        gsap.fromTo(
          el,
          { left: "14%" },
          { ...loop, left: "86%", duration: 28 },
        ),
        gsap.fromTo(el, { top: "20%" }, { ...loop, top: "80%", duration: 45 }),
        gsap.to(el, { ...loop, rotation: 20, duration: 60 }),
      ];
      tweens.forEach((tween) => tween.progress(Math.random()));
      const observer = new IntersectionObserver(([entry]) => {
        tweens.forEach((tween) => tween.paused(!entry.isIntersecting));
      });
      observer.observe(el.parentElement!);
      return () => observer.disconnect();
    });
    return () => media.revert();
  }, []);

  return (
    <>
      <div ref={light} className="sweep" aria-hidden="true" />
      <svg className="grain" aria-hidden="true" width="100%" height="100%">
        <defs>
          <filter id="entrance-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".9"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 1
                      0 0 0 0 1
                      0 0 0 0 1
                      .2126 .7152 .0722 0 0"
            />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter="url(#entrance-grain)" />
      </svg>
    </>
  );
}

function ScrollCue() {
  const reduced = useReducedMotion();
  return (
    <div className={`${s.cue} label`}>
      Scroll to view
      <motion.span
        animate={{ y: reduced ? 0 : [0, 6, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <ChevronDown size={18} aria-hidden />
      </motion.span>
    </div>
  );
}

const name = "Nifemi Adetiba";

function HeroName() {
  const reduced = useReducedMotion();
  return (
    <>
      {Array.from(name, (letter, i) => (
        <motion.span
          aria-hidden
          key={i}
          variants={{
            hidden: {
              opacity: 0,
              y: reduced ? 0 : 24,
              filter: reduced ? "none" : "blur(5px)",
            },
            visible: {
              opacity: 1,
              y: 0,
              filter: reduced ? "none" : "blur(0px)",
            },
          }}
          transition={{
            delay: reduced ? 0 : 1.2 + i * 0.025,
            duration: 0.48,
            ease: "easeOut",
          }}
        >
          {letter}
        </motion.span>
      ))}
    </>
  );
}

export default function Hero() {
  const reduced = useReducedMotion();
  const scale = useTransform(useEntranceProgress(), [0, 1], [1, 0.92]);
  const heading = useRef<HTMLHeadingElement>(null);
  const portrait = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    function align() {
      if (!heading.current || !portrait.current || !copy.current) return;
      const title = heading.current.getBoundingClientRect();
      const image = portrait.current.getBoundingClientRect();
      // Both rects include the group's scroll scale. CSS offsets are local.
      const zoom =
        title.width / parseFloat(getComputedStyle(heading.current).width);
      if (!zoom) return;
      Object.assign(copy.current.style, {
        left: `${(title.left - image.left) / zoom}px`,
        top: `${(title.top - image.top) / zoom}px`,
        width: `${title.width / zoom}px`,
      });
    }

    align();
    const observer = new ResizeObserver(align);
    observer.observe(heading.current!);
    observer.observe(portrait.current!);
    window.addEventListener("resize", align);
    document.fonts.ready.then(align);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", align);
    };
  }, []);

  return (
    <div className={s.hero}>
      <Sweep />
      <motion.div
        className={s.group}
        style={{ scale: reduced ? 1 : scale }}
        initial="hidden"
        animate="visible"
      >
        <h1 ref={heading} className={s.name} aria-label={name}>
          <HeroName />
        </h1>
        <div ref={portrait} className={s.print}>
          <LiquidPortrait />
          <div className={s.clip} aria-hidden="true">
            <div ref={copy} className={s.name}>
              <HeroName />
            </div>
          </div>
        </div>
        <p>Product designer ✦ Fintech ✦ SaaS</p>
      </motion.div>
      <ScrollCue />
    </div>
  );
}
