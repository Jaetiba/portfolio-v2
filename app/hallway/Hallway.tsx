"use client";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { wings } from "../../content/museum";
import { MainButton } from "../Buttons";
import { useEntranceProgress } from "../progress";
import Hero from "../Hero";
import { prepareScene } from "./scene";
import { travel } from "../journey";
import { clamp } from "./geometry";
import s from "./hallway.module.css";

const motionQuery = "(prefers-reduced-motion: reduce)";
function watchMotion(update: () => void) {
  const media = matchMedia(motionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

const Room = dynamic(() => import("./Room"), { ssr: false });

export default function Hallway({ menuOpen }: { menuOpen: boolean }) {
  const progress = useEntranceProgress();
  const reduced = useSyncExternalStore(
    watchMotion,
    () => matchMedia(motionQuery).matches,
    () => false,
  );
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof prepareScene> | null>(null);
  const [walking, setWalking] = useState(false);
  function enter(index: number) {
    if (walking) return;
    const href = "/wings/" + wings[index].slug;
    if (reduced) return travel(href);
    setWalking(true);
    scene.current?.enter(index, href);
  }
  const [world, setWorld] = useState<HTMLDivElement | null>(null);
  const doors = useRef<(HTMLButtonElement | null)[]>([]);
  const delay = useRef<number>(undefined);
  const lastActive = useRef(0);
  const [focus, setFocus] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const [awake, setAwake] = useState(false);
  const [entered, setEntered] = useState(false);
  const [end, setEnd] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const selected = focus === null ? null : wings[focus];
  const cancel = () => {
    window.clearTimeout(delay.current);
    delay.current = undefined;
  };
  function look(i: number) {
    cancel();
    lastActive.current = i;
    setActive(i);
    setFocus(i);
  }
  const lockUntil = useRef(0);
  const previous = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!live || menuOpen || walking) return;
    const stage = canvas.current!.parentElement!;

    let dwell: number | undefined;
    function reset() {
      clearTimeout(dwell);
      cancel();
    }
    function turn(index: number) {
      reset();
      lastActive.current = index;
      setActive(index);
      setFocus(index);
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const { clientX: x, clientY: y } = event;
      const last = previous.current;
      if (last && Math.hypot(x - last.x, y - last.y) < 3) return;
      previous.current = { x, y };
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("#plaque")) return reset();
      if (performance.now() < lockUntil.current) return;
      const index = doors.current.findIndex((door) => door?.contains(target));
      if (index < 0) {
        if (delay.current !== undefined) return;
        reset();
        if (focus !== null && !narrow)
          delay.current = window.setTimeout(() => setFocus(null), 380);
        return;
      }
      // Restart the dwell only on real movement.
      reset();
      if (index === focus) return;

      dwell = window.setTimeout(() => turn(index), 160);
    }
    stage.addEventListener("pointermove", move);
    return () => {
      reset();
      stage.removeEventListener("pointermove", move);
    };
  }, [focus, live, menuOpen, narrow, walking]);
  function step(by: number) {
    const index = ((focus ?? active) + by + wings.length) % wings.length;
    look(index);
    doors.current[index]?.focus({ preventScroll: true });
  }

  useLayoutEffect(() => {
    if (!world) return;
    const controller = prepareScene(world, canvas.current!, reduced);
    scene.current = controller;
    const restore = () => {
      controller.reset();
      setWalking(false);
      schedule();
    };
    const resize = () => {
      controller.resize();
      schedule();
    };
    let raf = 0;
    let restoreFrame = 0;
    let wasLive = false;
    let wasNarrow = false;
    function update() {
      raf = 0;
      const v = clamp((window.scrollY / innerHeight) * 100, 0, 900);
      progress.set(v / 900);
      const mobile = innerWidth < 760;
      const interactive = v >= (reduced ? 110 : 700) && v <= 830;
      controller.frame(v, interactive);
      if (!interactive && wasLive) {
        cancel();
        setFocus(null);
      } else if (interactive && mobile && (!wasLive || !wasNarrow)) {
        setFocus((previous) => previous ?? lastActive.current);
      }
      wasLive = interactive;
      wasNarrow = mobile;
      setLive(interactive);
      setNarrow(mobile);
      setAwake(v >= (reduced ? 110 : 470) && v < 880);
      setEntered(v >= 100);
      setEnd(v > 884);
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    raf = requestAnimationFrame(() => {
      const slug = new URLSearchParams(location.search).get("wing");
      const index = wings.findIndex((w) => w.slug === slug);
      if (index !== -1) {
        window.scrollTo({
          top: innerHeight * 7.6,
          behavior: "instant",
        });
        lastActive.current = index;
        setActive(index);
        setFocus(index);
        history.replaceState(history.state, "", location.pathname);
        restoreFrame = requestAnimationFrame(() =>
          doors.current[index]?.focus({ preventScroll: true }),
        );
      }
      update();
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("pageshow", restore);
    return () => {
      cancel();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(restoreFrame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pageshow", restore);
      controller.reset();
      scene.current = null;
    };
  }, [progress, reduced, world]);

  useLayoutEffect(() => {
    if (!live || !world || walking) return;
    if (focus !== null || world.hasAttribute("data-turn"))
      lockUntil.current = performance.now() + 950;
    const aim = () => scene.current?.aim(focus);
    aim();
    window.addEventListener("resize", aim);
    return () => window.removeEventListener("resize", aim);
  }, [live, narrow, focus, world, reduced, walking]);
  useEffect(() => {
    if (!live || menuOpen || walking) return;
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") {
        cancel();
        setFocus(null);
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        step(event.key === "ArrowLeft" ? -1 : 1);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <section id="hallway" className={s.tour}>
      <div className={s.stage}>
        <Room
          mount={setWorld}
          doors={doors}
          focus={focus}
          active={active}
          live={live && !walking}
          enter={enter}
          playing={awake && !menuOpen && !walking}
          reduced={reduced}
          look={look}
        />
        <div id="entrance" className={s.entrance} inert={entered}>
          <Hero reduced={reduced} />
        </div>
        <aside
          id="plaque"
          aria-live="polite"
          className={s.plaque}
          hidden={walking}
          data-show={live && !!selected && !walking}
          onFocus={cancel}
        >
          {live && selected && (
            <>
              <span className="label">Wing {selected.number}</span>
              <h2>{selected.title}</h2>
              <b>Nifemi Adetiba</b>
              <div>2026 · {selected.medium}</div>
              <div>{selected.kind}</div>
              <hr />
              <p>{selected.note}</p>
              <MainButton
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.altKey ||
                    event.shiftKey ||
                    event.button !== 0 ||
                    focus === null
                  )
                    return;
                  event.preventDefault();
                  enter(focus);
                }}
                label={focus === 3 ? "Enter the studio" : "Enter the wing"}
                href={"/wings/" + selected.slug}
              />
            </>
          )}
        </aside>
        {live && !walking && (
          <div className={s.hud}>
            <button aria-label="Previous doorway" onClick={() => step(-1)}>
              <ChevronLeft />
            </button>
            <span>
              Hover a doorway to look in. Click to walk in. Keep scrolling to go
              behind the scenes.
            </span>
            <button aria-label="Next doorway" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
        <div className={s.exit} aria-hidden="true" />
        <div className={s.next} hidden={!end}>
          <h2>Behind the scenes</h2>
          <p>Scratch pad, letters, café</p>
        </div>
      </div>
      <canvas ref={canvas} className={s.wash} aria-hidden="true" hidden />
      <div className={s.flash} data-walking={walking} aria-hidden="true" />
    </section>
  );
}
