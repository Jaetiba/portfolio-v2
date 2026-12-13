import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import s from "./nav.module.css";

export function usePageMenu() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const session = useRef<{ y: number; height: number; wing: boolean } | null>(
    null,
  );
  const reverse = useRef<() => void>(() => {});

  function show() {
    if (session.current) return;
    session.current = {
      y: window.scrollY,
      height: page.current!.offsetHeight,
      wing: false,
    };
    setOpen(true);
  }

  useLayoutEffect(() => {
    const saved = session.current;
    if (!saved) return;
    if (!open) {
      session.current = null;
      window.scrollTo({ top: saved.y, behavior: "instant" });
      trigger.current?.focus({ preventScroll: true });
      if (saved.wing) window.location.hash = "hallway";
      return;
    }

    const wrapper = page.current!;
    const menu = panel.current!;
    const bar = menu.querySelector<HTMLElement>("." + s.row)!;
    const close = bar.querySelector("button")!;
    const cards = Array.from(menu.querySelectorAll<HTMLElement>("." + s.slot));
    const strip = menu.querySelector<HTMLElement>("." + s.strip)!;
    const pill = wrapper.querySelector<HTMLElement>("." + s.back)!;
    const back = pill.parentElement!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menu.scrollTop = 0;
    close.focus({ preventScroll: true });

    let closing = false;
    let lift: gsap.core.Tween | undefined;
    const finish = () => setOpen(false);
    function build() {
      const styles = getComputedStyle(menu);
      const gap = parseFloat(styles.getPropertyValue("--edge"));
      const peek =
        (innerHeight * parseFloat(styles.getPropertyValue("--peek"))) / 100;
      const scale = (innerWidth - 2 * gap) / innerWidth;
      const intro = {
        opacity: 1,
        y: 0,
        ease: "expo.out",
        immediateRender: false,
      };
      return gsap
        .timeline({
          paused: true,
          defaults: { ease: "expo.inOut" },
          onReverseComplete: finish,
        })
        .to(
          wrapper,
          {
            scale,
            y: innerHeight - peek,
            borderRadius: 6 / scale,
            boxShadow:
              "0 0 0 1px rgba(30,30,30,.25), 0 -12px 40px rgba(30,30,30,.18)",
            duration: 1.15,
          },
          0,
        )
        .fromTo(bar, { y: -28, opacity: 0 }, { ...intro, duration: 0.7 }, 0.3)
        .fromTo(
          [...cards, strip],
          { y: -48, opacity: 0 },
          { ...intro, duration: 0.9, stagger: 0.07 },
          0.38,
        )
        .to(pill, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0.9);
    }
    let timeline = build();
    if (reduced.matches) timeline.progress(1);
    else timeline.play();

    function hover(up: boolean) {
      if (reduced.matches || closing || timeline.progress() !== 1) return;
      lift?.kill();
      lift = gsap.to(wrapper, {
        "--lift": up ? "-14px" : "0px",
        duration: 0.5,
        ease: "expo.out",
      });
    }
    const enter = () => hover(true);
    const leave = () => hover(false);
    reverse.current = () => {
      if (closing) return;
      leave();
      closing = true;
      if (reduced.matches || timeline.time() === 0) finish();
      else timeline.timeScale(1.35).reverse();
    };
    function resize() {
      if (closing) return;
      lift?.kill();
      wrapper.style.removeProperty("--lift");
      timeline.revert();
      timeline = build().progress(1);
    }
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") reverse.current();
      if (e.key !== "Tab") return;
      if (e.shiftKey && e.target === close) {
        e.preventDefault();
        back.focus({ preventScroll: true });
      } else if (!e.shiftKey && e.target === back) {
        e.preventDefault();
        close.focus({ preventScroll: true });
      }
    }
    wrapper.addEventListener("mouseenter", enter);
    wrapper.addEventListener("mouseleave", leave);
    window.addEventListener("resize", resize);
    document.addEventListener("keydown", keys);
    return () => {
      wrapper.removeEventListener("mouseenter", enter);
      wrapper.removeEventListener("mouseleave", leave);
      window.removeEventListener("resize", resize);
      document.removeEventListener("keydown", keys);
      lift?.kill();
      timeline.revert();
      wrapper.removeAttribute("style");
      document.body.style.overflow = overflow;
    };
  }, [open]);

  return {
    open,
    trigger,
    panel,
    page,
    show,
    height: open ? session.current?.height : undefined,
    offset: open ? -(session.current?.y ?? 0) : undefined,
    close: () => reverse.current(),
    visitWing: () => {
      if (session.current) session.current.wing = true;
      reverse.current();
    },
  };
}
