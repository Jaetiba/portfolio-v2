"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Study } from "../../content/museum";
import { MainButton, MinorButton, RollLabel } from "../Buttons";
import { useJourney } from "../journey";
import Doherty from "../Doherty";
import Exhibit from "./Exhibit";
import { Tubes, TopBar } from "./Room";
import s from "./gallery.module.css";

function useWallWalk() {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const plan = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const go = useRef<(index: number) => void>(() => {});
  useLayoutEffect(() => {
    const wall = track.current!,
      frame = viewport.current!,
      tour = section.current!,
      nav = plan.current!;
    const panels = Array.from(wall.children) as HTMLElement[];
    const native = matchMedia(
      "(max-width:759px), (prefers-reduced-motion:reduce)",
    );
    const reduced = matchMedia("(prefers-reduced-motion:reduce)");
    let max = 0,
      index = 0,
      raf = 0;
    const offset = (i: number) => Math.min(panels[i].offsetLeft, max);
    function paint() {
      raf = 0;
      const x = native.matches
        ? frame.scrollLeft
        : Math.min(max, Math.max(0, -tour.getBoundingClientRect().top));
      if (!native.matches) wall.style.transform = `translateX(${-x}px)`;
      tour.style.setProperty("--walk", String(x / (max || 1)));
      const closest = panels.reduce(
        (best, _, i) =>
          Math.abs(offset(i) - x) < Math.abs(offset(best) - x) ? i : best,
        0,
      );
      if (closest !== index) {
        index = closest;
        setCurrent(index);
        const target = Array.from(nav.querySelectorAll("button"))
          .reverse()
          .find((button) => Number(button.dataset.wall) <= index)!;
        nav.scrollLeft =
          target.offsetLeft - (nav.clientWidth - target.offsetWidth) / 2;
      }
    }
    function measure() {
      max = wall.scrollWidth - frame.clientWidth;
      tour.style.height = native.matches ? "auto" : `calc(100dvh + ${max}px)`;
      if (native.matches) wall.style.transform = "none";
      else frame.scrollLeft = 0;
      paint();
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(paint);
    }
    function move(i: number) {
      const target = Math.max(0, Math.min(i, panels.length - 1));
      const behavior = reduced.matches ? "instant" : "smooth";
      if (native.matches) frame.scrollTo({ left: offset(target), behavior });
      else window.scrollTo({ top: tour.offsetTop + offset(target), behavior });
    }
    go.current = move;
    function keys(e: KeyboardEvent) {
      if (
        (e.target as Element).closest("input,textarea,video,[role=dialog]") ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey
      )
        return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        move(index + (e.key === "ArrowRight" ? 1 : -1));
      }
    }
    function focus(e: FocusEvent) {
      const panel = (e.target as Element).closest<HTMLElement>("section");
      if (panel && panels.includes(panel)) move(panels.indexOf(panel));
    }
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(wall);
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    frame.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("keydown", keys);
    wall.addEventListener("focusin", focus);
    native.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      frame.removeEventListener("scroll", schedule);
      window.removeEventListener("keydown", keys);
      wall.removeEventListener("focusin", focus);
      native.removeEventListener("change", measure);
    };
  }, []);
  return { section, viewport, track, plan, current, go };
}

export default function Gallery({
  study,
  next,
}: {
  study: Study;
  next: { title: string; slug: string };
}) {
  const { number, title, slug, walls, medium, date } = study;
  const teardown = !number;
  const back = teardown
    ? "/wings/teardowns?app=" + slug
    : "/museum?wing=" + slug;
  const backLabel = teardown ? "Back to the studio" : "Back to the hallway";
  const meta = [
    date === "TODO" ? "Date TODO" : date.split(" ").at(-1),
    medium,
  ].join(" · ");
  const { section, viewport, track, plan, current, go } = useWallWalk();
  const planItems = ["Entrance", ...walls.map((w) => w.part)];
  useJourney(back);
  return (
    <main ref={section} className={s.tour} data-teardown={teardown}>
      <div className={s.stage}>
        <TopBar
          href={back}
          back={backLabel}
          label={
            teardown ? "Teardowns · " + title : "Wing " + number + " · " + title
          }
        />
        {teardown && <Tubes />}
        <div ref={viewport} className={s.viewport}>
          <div ref={track} className={s.track}>
            <section className={s.start}>
              <div className={s.copy}>
                <span className="label">
                  {teardown ? "Teardown" : "Wing " + number}
                </span>
                <h1>{title}</h1>
                <b>
                  Nifemi Adetiba
                  {teardown
                    ? " · " + (date === "TODO" ? "Date TODO" : date)
                    : ""}
                </b>
                <p>{study.note}</p>
                {study.facts && (
                  <dl>
                    {Object.entries({
                      ...study.facts,
                      Status: study.status,
                    }).map(([term, value]) => (
                      <div key={term}>
                        <dt className="label">{term}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <span className={s.hint}>
                  Scroll to walk along the wall{" "}
                  <ArrowRight size={17} aria-hidden />
                </span>
              </div>
              <Exhibit piece={study.hero} meta={meta} priority />
            </section>
            {walls.map(({ part, heading, body, exhibit }, i) => (
              <section key={i}>
                <div className={s.copy}>
                  <span className="label">
                    Wall {String(i + 2).padStart(2, "0")} · {part}
                  </span>
                  <h2>{heading}</h2>
                  {body.map((text, j) => (
                    <p key={j}>{text}</p>
                  ))}
                </div>
                <Exhibit piece={exhibit} meta={meta} />
              </section>
            ))}
            <section className={s.end}>
              <h2 className="label">
                {teardown ? "End of teardown" : "End of wing " + number}
              </h2>
              <MinorButton label={backLabel} back journey href={back} />
              <MainButton
                label={
                  (teardown ? "Next teardown: " : "Next wing: ") + next.title
                }
                href={(teardown ? "/wings/teardowns/" : "/wings/") + next.slug}
                journey
              />
            </section>
          </div>
        </div>
        <nav className={s.plan} ref={plan} aria-label="Wall plan">
          {planItems.map(
            (part, i) =>
              planItems.indexOf(part) === i && (
                <button
                  key={i}
                  aria-label={part}
                  data-wall={i}
                  aria-current={
                    planItems[current] === part ? "step" : undefined
                  }
                  onClick={() => go.current(i)}
                >
                  <RollLabel label={part} />
                </button>
              ),
          )}
        </nav>
        <Doherty room={teardown ? title + " teardown" : title} />
      </div>
      <div className="arrival" aria-hidden />
    </main>
  );
}
