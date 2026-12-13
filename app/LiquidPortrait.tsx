"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import s from "./hero.module.css";

export default function LiquidPortrait() {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const root = svg.current!;
    const lead = root.querySelector("circle")!;
    const group = lead.parentNode!;
    const noise = root.querySelector("feTurbulence")!;
    const media = gsap.matchMedia();
    media.add(
      { reduced: "(prefers-reduced-motion: reduce)", all: "all" },
      (context) => {
        const reduced = context.conditions!.reduced;
        // SVG circle coordinates are animated lengths, so tween numeric proxies.
        const point = { cx: 0, cy: 0 };
        function place() {
          lead.setAttribute("cx", String(point.cx));
          lead.setAttribute("cy", String(point.cy));
        }
        const follow = { duration: 0.6, ease: "power3.out", onUpdate: place };
        const xTo = gsap.quickTo(point, "cx", follow);
        const yTo = gsap.quickTo(point, "cy", follow);
        const ripple = reduced
          ? null
          : gsap.fromTo(
              noise,
              { attr: { baseFrequency: 0.0065 } },
              {
                attr: { baseFrequency: 0.0095 },
                duration: 8,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
                paused: true,
              },
            );
        const drops = new Set<SVGCircleElement>();
        let hovering = false;
        let previous = { ...point };
        let lastTime = 0;

        function coordinates(event: PointerEvent) {
          const box = root.getBoundingClientRect();
          return {
            cx: ((event.clientX - box.left) * 1440) / box.width,
            cy: ((event.clientY - box.top) * 1800) / box.height,
          };
        }
        function rest() {
          if (!hovering && !drops.size && !lead.r.baseVal.value)
            ripple?.pause();
        }
        function drop(
          { cx, cy }: typeof point,
          radius: number,
          duration: number,
        ) {
          const circle = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "circle",
          );
          circle.setAttribute("cx", String(cx));
          circle.setAttribute("cy", String(cy));
          circle.setAttribute("r", String(radius));
          group.appendChild(circle);
          drops.add(circle);
          ripple?.play();
          const remove = () => {
            circle.remove();
            drops.delete(circle);
            rest();
          };
          if (reduced) gsap.to(circle, { duration, onComplete: remove });
          else
            gsap.to(circle, {
              attr: { r: 0 },
              duration,
              ease: "power2.out",
              onComplete: remove,
            });
        }
        function trail(time: number) {
          if (time - lastTime < 0.045) return;
          const speed =
            Math.hypot(point.cx - previous.cx, point.cy - previous.cy) /
            ((time - lastTime) * 60);
          previous = { ...point };
          lastTime = time;
          if (speed > 0.1) drop(point, Math.min(260, 150 + speed * 3), 0.7);
        }
        function enter(event: PointerEvent) {
          if (event.pointerType !== "mouse") return;
          hovering = true;
          xTo.tween.pause();
          yTo.tween.pause();
          Object.assign(point, coordinates(event));
          place();
          previous = { ...point };
          lastTime = gsap.ticker.time;
          ripple?.play();
          if (!reduced) gsap.ticker.add(trail);
          gsap.to(lead, {
            attr: { r: 380 },
            duration: reduced ? 0 : 0.8,
            ease: "power3.out",
            overwrite: true,
          });
        }
        function move(event: PointerEvent) {
          if (!hovering || event.pointerType !== "mouse") return;
          const target = coordinates(event);
          if (reduced) {
            Object.assign(point, target);
            place();
          } else {
            xTo(target.cx);
            yTo(target.cy);
          }
        }
        function leave(event: PointerEvent) {
          if (event.pointerType !== "mouse") return;
          hovering = false;
          gsap.ticker.remove(trail);
          gsap.to(lead, {
            attr: { r: 0 },
            duration: reduced ? 0 : 0.6,
            ease: "power2.inOut",
            overwrite: true,
            onComplete: rest,
          });
        }
        function tap(event: PointerEvent) {
          if (event.pointerType !== "mouse") drop(coordinates(event), 420, 2.5);
        }
        root.addEventListener("pointerenter", enter);
        root.addEventListener("pointermove", move);
        root.addEventListener("pointerleave", leave);
        root.addEventListener("pointerdown", tap);
        return () => {
          root.removeEventListener("pointerenter", enter);
          root.removeEventListener("pointermove", move);
          root.removeEventListener("pointerleave", leave);
          root.removeEventListener("pointerdown", tap);
          gsap.ticker.remove(trail);
          gsap.killTweensOf([point, lead, noise, ...drops]);
          lead.setAttribute("r", "0");
          drops.forEach((circle) => circle.remove());
        };
      },
    );
    return () => media.revert();
  }, []);
  return (
    <svg
      ref={svg}
      className={s.portrait}
      viewBox="0 0 1440 1800"
      role="img"
      aria-label="Portrait of Nifemi Adetiba"
    >
      <defs>
        <filter
          id="goo"
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="34" />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -11"
            result="blob"
          />
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008"
            numOctaves="2"
            result="noise"
          />
          <feDisplacementMap
            in="blob"
            in2="noise"
            scale="70"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <mask
          id="reveal"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="1440"
          height="1800"
        >
          <g filter="url(#goo)" fill="white">
            <circle className="lead" r="0" />
          </g>
        </mask>
      </defs>
      <image href="/nifemi-portrait-bw.jpg" width="1440" height="1800" />
      <image
        href="/nifemi-portrait-colour.jpg"
        width="1440"
        height="1800"
        mask="url(#reveal)"
      />
    </svg>
  );
}
