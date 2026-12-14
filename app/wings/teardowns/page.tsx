"use client";
import { useLayoutEffect, useRef, useState } from "react";
import Easel from "../../gallery/Easel";
import { gsap } from "gsap";
import { MainButton } from "../../Buttons";
import { TopBar, Tubes } from "../../gallery/Room";
import { travel, useJourney } from "../../journey";
import { teardowns } from "../../../content/teardowns";
import s from "../../gallery/gallery.module.css";

const back = "/museum?wing=teardowns";
export default function Studio() {
  const studio = useRef<HTMLElement>(null);
  const [selected, select] = useState<number | null>(null);
  useJourney(back);
  useLayoutEffect(() => {
    const root = studio.current!;
    const app = new URLSearchParams(location.search).get("app");
    const easel = Array.from(
      root.querySelectorAll<HTMLButtonElement>("button[data-app]"),
    ).find((el) => el.dataset.app === app);
    if (easel) {
      easel.focus({ preventScroll: true });
      easel.scrollIntoView({
        block: "nearest",
        inline: "center",
        behavior: "instant",
      });
    }
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const tubes = root.querySelectorAll("i");
      const lights = gsap.timeline();
      tubes.forEach((tube, i) => {
        const start = i * 0.23;
        gsap.set(tube, { opacity: 0.06 });
        for (const [delay, opacity] of [
          [0, 0.54],
          [0.09, 0.08],
          [0.24, 0.85],
          [0.32, 0.2],
          [0.55, 0.95],
          [0.61, 0.63],
          [0.7, 1],
        ]) {
          lights.set(tube, { opacity }, start + delay);
        }
      });
      lights
        .to(
          root.querySelector("." + s.dark),
          { opacity: 0, duration: 0.7, ease: "power2.out" },
          0.5,
        )
        .to(tubes, {
          opacity: 0.98,
          duration: 4,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
    });
    return () => media.revert();
  }, []);
  return (
    <main ref={studio} className={s.studio}>
      <TopBar
        href={back}
        back="Back to the hallway"
        label="Wing 04 · Teardowns · The redesign studio"
      />
      <Tubes />
      <div className={s.intro}>
        <h1>Three apps I took apart and put back together.</h1>
        <p>
          Shuttlers, Carbon and Raenest. Each one came in with one UX problem
          and left with a redesign.
        </p>
      </div>
      <div className={s.easels}>
        {teardowns.map((app, i) => {
          const href = "/wings/teardowns/" + app.slug;
          return (
            <div
              className={s.station}
              key={app.slug}
              data-show={selected === i}
              onMouseLeave={() => {
                if (matchMedia("(hover:hover)").matches) select(null);
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) select(null);
              }}
            >
              <button
                className={s.easel}
                data-app={app.slug}
                aria-expanded={selected === i}
                aria-controls={app.slug + "-report"}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") select(i);
                }}
                onFocus={() => select(i)}
                onClick={() => {
                  if (innerWidth < 760) select(i);
                  else travel(href);
                }}
              >
                <Easel {...app.hero} />
                <strong>{app.title}</strong>
                <span>{app.caption}</span>
              </button>
              <aside id={app.slug + "-report"} className={s.report}>
                <span className="label">Condition report</span>
                <h2>{app.title}</h2>
                <b>The one problem</b>
                <p>{app.note}</p>
                <b>What I changed</b>
                <p>{app.change}</p>
                <MainButton label="Open the teardown" href={href} journey />
              </aside>
            </div>
          );
        })}
      </div>
      <div className={s.dark} aria-hidden />
    </main>
  );
}
