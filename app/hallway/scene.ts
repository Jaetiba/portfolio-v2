import {
  camera,
  clamp,
  r2,
  smooth,
  viewAt,
  wingView,
  type View,
} from "./geometry";
import { prepareCorridor } from "./lighting";
import { prepareWash } from "./wash";
import s from "./hallway.module.css";

export function prepareScene(
  room: HTMLDivElement,
  canvas: HTMLCanvasElement,
  reduced: boolean,
) {
  const { lights, cull } = prepareCorridor(room);
  const stage = room.parentElement!;
  const entrance = stage.querySelector<HTMLElement>("#entrance")!;
  const exit = stage.querySelector<HTMLElement>("." + s.exit)!;
  const next = stage.querySelector<HTMLElement>("." + s.next)!;
  let wash = prepareWash(canvas);
  let current: View | undefined;
  let settle: number | undefined;
  let walking = false;
  let walkFrame = 0;
  let finish: number | undefined;
  let oldOverflow = "";
  function frame(v: number, live: boolean) {
    if (walking) return;
    wash(v, reduced);
    if (v <= 110)
      entrance.style.transform = `translateY(${reduced ? 0 : r2(-12 * smooth(0, 100, v))}vh)`;
    lights(v, reduced);
    exit.style.opacity = String(
      reduced ? Number(v >= 884) : r2(smooth(864, 884, v)),
    );
    next.style.opacity = String(reduced ? 1 : r2(smooth(884, 897, v)));
    if (!live || !current) {
      clearTimeout(settle);
      room.removeAttribute("data-turn");
      current = viewAt(v, reduced);
      cull(current);
      room.style.transform = camera(current);
    }
  }
  function aim(index: number | null) {
    if (walking) return;
    clearTimeout(settle);
    const target = index === null ? viewAt(760, reduced) : wingView(index);
    if (index !== null) room.setAttribute("data-turn", "");
    const turning = !reduced && room.hasAttribute("data-turn");
    cull(target, turning ? current : undefined);
    room.style.transform = camera(target);
    current = target;
    if (turning) settle = window.setTimeout(() => cull(target), 950);
  }
  function reset() {
    clearTimeout(settle);
    clearTimeout(finish);
    cancelAnimationFrame(walkFrame);
    if (!walking) return;
    document.body.style.overflow = oldOverflow;
    walking = false;
    room.removeAttribute("data-walking");
    room.removeAttribute("data-turn");
    current = undefined;
  }
  function enter(index: number, href: string) {
    if (walking) return;
    walking = true;
    oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    clearTimeout(settle);
    const target = wingView(index, true);
    room.setAttribute("data-walking", "");
    room.style.transform = camera(target);
    // Cull against the actual interpolated camera, including the final close-up.
    function follow() {
      const matrix = new DOMMatrix(getComputedStyle(room).transform);
      cull({
        ...target,
        d: -matrix.m43,
        yaw: (Math.atan2(matrix.m31, matrix.m11) * 180) / Math.PI,
      });
      walkFrame = requestAnimationFrame(follow);
    }
    walkFrame = requestAnimationFrame(follow);
    finish = window.setTimeout(() => {
      window.location.assign(href);
      reset();
      frame(clamp((scrollY / innerHeight) * 100, 0, 900), false);
      aim(index);
    }, 1450);
  }
  return {
    frame,
    aim,
    enter,
    reset,
    resize() {
      wash = prepareWash(canvas);
    },
  };
}
