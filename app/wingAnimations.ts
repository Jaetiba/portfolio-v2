import { gsap } from "gsap";
const NS = "http://www.w3.org/2000/svg";
const BG = "fill:var(--card-bg)";
const CH = "ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789";
let uid = 0;
const E = <K extends keyof SVGElementTagNameMap>(
  t: K,
  a: Record<string, string | number>,
  p?: SVGElement,
) => {
  const n = document.createElementNS(NS, t);
  for (const k in a || {}) n.setAttribute(k, String(a[k]));
  if (p) p.appendChild(n);
  return n;
};
const T = (
  p: SVGElement,
  x: number,
  y: number,
  s: string,
  o: {
    size?: number;
    anchor?: string;
    w?: number;
    ls?: string;
    op?: number;
  } = {},
) => {
  const n = E(
    "text",
    {
      x,
      y,
      "font-size": o.size || 11,
      "text-anchor": o.anchor || "start",
      "font-weight": o.w || 500,
      "letter-spacing": o.ls || ".14em",
      fill: "currentColor",
      opacity: o.op == null ? 1 : o.op,
    },
    p,
  );
  n.textContent = s;
  return n;
};
export const svgRoot = () =>
  E("svg", { viewBox: "0 0 300 420", "aria-hidden": "true", class: "wv" });

/* Wing 01 Retour: a departures board flips a cancelled flight to a refund on its way */
export function retour(svg: SVGSVGElement) {
  const n = 10,
    w = 24,
    h = 36,
    gap = 3,
    tw = n * w + (n - 1) * gap,
    x0 = (300 - tw) / 2;
  const row = (y: number) => {
    const cells: { f: SVGGElement; t: SVGTextElement }[] = [];
    for (let i = 0; i < n; i++) {
      const g = E(
        "g",
        { transform: `translate(${x0 + i * (w + gap)},${y})` },
        svg,
      );
      E(
        "rect",
        {
          width: w,
          height: h,
          rx: 2,
          fill: "currentColor",
          "fill-opacity": 0.09,
        },
        g,
      );
      const f = E("g", {}, g);
      E("rect", { width: w, height: h, fill: "none" }, f);
      const t = E(
        "text",
        {
          x: w / 2,
          y: h / 2 + 7,
          "text-anchor": "middle",
          "font-size": 19,
          "font-weight": 600,
          fill: "currentColor",
        },
        f,
      );
      E(
        "line",
        {
          x1: 0,
          x2: w,
          y1: h / 2,
          y2: h / 2,
          style: "stroke:var(--card-bg)",
          "stroke-width": 1.5,
        },
        g,
      );
      cells.push({ f, t });
    }
    return cells;
  };
  T(svg, x0, 50, "FLIGHT", { op: 0.55 });
  const r1 = row(60);
  T(svg, x0, 130, "STATUS", { op: 0.55 });
  const r2 = row(140);
  const r3 = row(182);
  const ty = 286;
  T(svg, x0, ty - 24, "REFUND", { op: 0.55 });
  E(
    "rect",
    {
      x: x0,
      y: ty,
      width: tw,
      height: 3,
      fill: "currentColor",
      "fill-opacity": 0.15,
    },
    svg,
  );
  const bar = E(
    "rect",
    { x: x0, y: ty, width: tw, height: 3, fill: "currentColor" },
    svg,
  );
  const DX = (i: number) => x0 + 7 + ((tw - 14) * i) / 2;
  const dots = ["Filed", "Approved", "Paid"].map((s, i) => {
    const x = DX(i);
    const d = E(
      "circle",
      {
        cx: x,
        cy: ty + 1.5,
        r: 6,
        style: BG,
        stroke: "currentColor",
        "stroke-width": 1.5,
      },
      svg,
    );
    T(svg, i == 0 ? x0 : i == 2 ? x0 + tw : x, ty + 32, s.toUpperCase(), {
      anchor: i == 0 ? "start" : i == 2 ? "end" : "middle",
      op: 0.75,
    });
    return d;
  });
  /* A folded paper plane that passes along the bottom, pausing under each stop */
  const py = 362;
  const trail = E(
    "line",
    {
      x1: x0 - 30,
      x2: x0 - 30,
      y1: py + 2,
      y2: py + 2,
      stroke: "currentColor",
      "stroke-width": 1.2,
      "stroke-dasharray": "2 6",
      "stroke-linecap": "round",
      opacity: 0.45,
    },
    svg,
  );
  const plane = E("g", {}, svg);
  const pb = E("g", {}, plane);
  const P = (d: string, op: number) =>
    E("path", { d, fill: "currentColor", "fill-opacity": op }, pb);
  P("M-24 -10 L6 2 L-14 2 Z", 0.95);
  P("M-14 2 L6 2 L-20 10 Z", 0.55);
  P("M-24 -10 L-14 2 L-19 2 Z", 0.35);
  E(
    "line",
    {
      x1: -14,
      y1: 2,
      x2: 6,
      y2: 2,
      style: "stroke:var(--card-bg)",
      "stroke-width": 1,
    },
    pb,
  );
  E(
    "line",
    {
      x1: -24,
      y1: -10,
      x2: 6,
      y2: 2,
      stroke: "currentColor",
      "stroke-width": 0.8,
      opacity: 0.6,
    },
    pb,
  );
  gsap.set(plane, { x: x0 - 30, y: py, opacity: 0 });
  gsap.set(bar, { scaleX: 0, transformOrigin: "0% 50%" });
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
  const flip = (
    cells: ReturnType<typeof row>,
    str: string,
    at: number,
    quick?: number,
  ) => {
    str = str.padEnd(n);
    cells.forEach((c, i) => {
      let p = at + i * 0.045;
      const cyc = quick ? 1 : 3 + ((i * 7) % 4);
      for (let k = 0; k <= cyc; k++) {
        const ch =
          k == cyc ? str[i] : CH[(i * 11 + k * 7 + str.length) % CH.length];
        tl.to(
          c.f,
          {
            scaleY: 0,
            transformOrigin: "50% 50%",
            duration: 0.04,
            ease: "power1.in",
          },
          p,
        );
        tl.call(
          () => {
            c.t.textContent = ch.trim();
          },
          [],
          p + 0.04,
        );
        tl.to(
          c.f,
          { scaleY: 1, duration: 0.045, ease: "power1.out" },
          p + 0.04,
        );
        p += 0.095;
      }
    });
  };
  tl.set(dots, { attr: { style: BG } }, 0);
  flip(r1, "LH 1405", 0);
  flip(r2, "CANCELLED", 0.35);
  tl.to(
    r2.map((c) => c.t),
    { opacity: 0.15, duration: 0.16, repeat: 5, yoyo: true, ease: "none" },
    2.2,
  );
  flip(r2, "REFUND", 3.6);
  flip(r3, "ON ITS WAY", 3.85);
  tl.set(plane, { x: x0 - 30, opacity: 0 }, 0).set(
    trail,
    { attr: { x2: x0 - 30 } },
    0,
  );
  tl.to(
    pb,
    { y: -3, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: 7 },
    4.9,
  );
  tl.to(plane, { opacity: 1, duration: 0.4 }, 4.9);
  const go = (x: number, t: number, d: number) => {
    tl.to(plane, { x, duration: d, ease: "power2.inOut" }, t);
    tl.to(
      trail,
      { attr: { x2: x - 26 }, duration: d, ease: "power2.inOut" },
      t,
    );
  };
  go(DX(0), 4.9, 0.7);
  tl.set(dots[0], { attr: { style: "fill:currentColor" } }, 5.6);
  go(DX(1), 6, 1);
  tl.to(bar, { scaleX: 0.5, duration: 1, ease: "power2.inOut" }, 6);
  tl.set(dots[1], { attr: { style: "fill:currentColor" } }, 7);
  go(DX(2), 7.4, 1);
  tl.to(bar, { scaleX: 1, duration: 1, ease: "power2.inOut" }, 7.4);
  tl.set(dots[2], { attr: { style: "fill:currentColor" } }, 8.4);
  go(x0 + tw + 40, 8.8, 0.9);
  tl.to(plane, { opacity: 0, duration: 0.4 }, 9.3);
  tl.to(
    trail,
    { attr: { x1: x0 + tw + 20 }, duration: 0.7, ease: "power2.in" },
    9.3,
  );
  flip(r1, "", 9.8, 1);
  flip(r2, "", 9.85, 1);
  flip(r3, "", 9.9, 1);
  tl.to(bar, { scaleX: 0, duration: 0.5, ease: "power2.inOut" }, 9.8);
  tl.set(dots, { attr: { style: BG } }, 10.1);
  tl.set(trail, { attr: { x1: x0 - 30 } }, 10.3);
  return tl;
}

/* Wing 02 Zenvyra: blurred agent IDs shuffle, one is pulled, scanned clear and stamped verified */
export function zenvyra(svg: SVGSVGElement) {
  const id = "z" + uid++;
  const defs = E("defs", {}, svg);
  const f = E(
    "filter",
    { id: id + "b", x: "-20%", y: "-20%", width: "140%", height: "140%" },
    defs,
  );
  E("feGaussianBlur", { stdDeviation: 2.6 }, f);
  const cp = E("clipPath", { id: id + "c" }, defs);
  const cr = E("rect", { x: -10, y: -10, width: 220, height: 0 }, cp);
  const card = (p: SVGElement, s: number) => {
    const g = E("g", {}, p);
    E(
      "rect",
      {
        width: 200,
        height: 124,
        rx: 8,
        style: BG,
        stroke: "currentColor",
        "stroke-width": 1.5,
      },
      g,
    );
    T(g, 18, 26, "AGENT ID", { size: 9, op: 0.55 });
    E(
      "circle",
      { cx: 42, cy: 66, r: 20, fill: "currentColor", "fill-opacity": 0.16 },
      g,
    );
    E(
      "circle",
      { cx: 42, cy: 60, r: 7, fill: "currentColor", "fill-opacity": 0.6 },
      g,
    );
    E(
      "path",
      { d: "M29 80 q13 -15 26 0 Z", fill: "currentColor", "fill-opacity": 0.6 },
      g,
    );
    E(
      "rect",
      {
        x: 74,
        y: 50,
        width: [96, 80, 104, 88][s],
        height: 9,
        rx: 2,
        fill: "currentColor",
        "fill-opacity": 0.75,
      },
      g,
    );
    E(
      "rect",
      {
        x: 74,
        y: 67,
        width: [60, 72, 52, 66][s],
        height: 7,
        rx: 2,
        fill: "currentColor",
        "fill-opacity": 0.35,
      },
      g,
    );
    E(
      "rect",
      {
        x: 18,
        y: 98,
        width: 164,
        height: 6,
        rx: 2,
        fill: "currentColor",
        "fill-opacity": 0.18,
      },
      g,
    );
    E(
      "rect",
      {
        x: 18,
        y: 109,
        width: [100, 120, 90, 110][s],
        height: 6,
        rx: 2,
        fill: "currentColor",
        "fill-opacity": 0.18,
      },
      g,
    );
    return g;
  };
  const deck = [0, 1, 2, 3].map((i) => {
    const g = E("g", { filter: `url(#${id}b)` }, svg);
    card(g, i);
    return g;
  });
  const base = (i: number) => 150 - i * 7;
  gsap.set(deck, { x: 50, y: base });
  const hero = E("g", {}, svg);
  const hb = E("g", { filter: `url(#${id}b)` }, hero);
  card(hb, 2);
  const sharp = E("g", { "clip-path": `url(#${id}c)` }, hero);
  card(sharp, 2);
  const scan = E("g", {}, hero);
  E(
    "rect",
    {
      x: -10,
      y: -16,
      width: 220,
      height: 16,
      fill: "currentColor",
      opacity: 0.1,
    },
    scan,
  );
  E(
    "rect",
    { x: -10, y: -1.5, width: 220, height: 2, fill: "currentColor" },
    scan,
  );
  gsap.set(hero, { x: 50, y: 92, opacity: 0 });
  const seal = E("g", { transform: "translate(240,212)" }, svg);
  const ring = E(
    "circle",
    { r: 30, fill: "none", stroke: "currentColor", "stroke-width": 1.5 },
    seal,
  );
  const stamp = E("g", {}, seal);
  E("circle", { r: 30, fill: "currentColor" }, stamp);
  E(
    "circle",
    {
      r: 24,
      fill: "none",
      style: "stroke:var(--card-bg)",
      "stroke-width": 1,
      "stroke-dasharray": "2 3",
    },
    stamp,
  );
  E(
    "path",
    {
      d: "M-11 1 l7 7 l15 -16",
      fill: "none",
      style: "stroke:var(--card-bg)",
      "stroke-width": 3.5,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    },
    stamp,
  );
  gsap.set([ring, stamp], { opacity: 0, transformOrigin: "50% 50%" });
  const vt = T(svg, 150, 262, "VERIFIED AGENT", { size: 13, anchor: "middle" });
  gsap.set(vt, { opacity: 0 });
  const others = [deck[0], deck[1], deck[3]];
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.3 });
  tl.set(hero, { opacity: 0, x: 50 }, 0)
    .set(deck[2], { opacity: 1 }, 0)
    .set(cr, { attr: { height: 0 } }, 0)
    .set(scan, { y: -10, opacity: 1 }, 0);
  [0, 1.3].forEach((t) => {
    tl.to(
      deck,
      {
        x: (i) => 50 + (i - 1.5) * 36,
        y: (i) => 156 - Math.abs(i - 1.5) * 14,
        duration: 0.45,
        ease: "power3.inOut",
        stagger: 0.03,
      },
      t,
    );
    tl.to(
      deck,
      {
        x: 50,
        y: base,
        duration: 0.45,
        ease: "power3.inOut",
        stagger: { each: 0.03, from: "end" },
      },
      t + 0.6,
    );
  });
  tl.to(deck[2], { y: 92, duration: 0.6, ease: "power3.out" }, 2.7);
  tl.to(
    others,
    { y: (i) => 296 - i * 6, opacity: 0.3, duration: 0.6, ease: "power3.out" },
    2.7,
  );
  tl.set(hero, { opacity: 1 }, 3.3).set(deck[2], { opacity: 0 }, 3.3);
  tl.to(
    cr,
    { attr: { height: 144 }, duration: 1.4, ease: "power1.inOut" },
    3.4,
  );
  tl.to(scan, { y: 134, duration: 1.4, ease: "power1.inOut" }, 3.4);
  tl.to(scan, { opacity: 0, duration: 0.25 }, 4.8);
  tl.fromTo(
    stamp,
    { scale: 2.6, opacity: 0 },
    {
      immediateRender: false,
      scale: 1,
      opacity: 1,
      duration: 0.22,
      ease: "power4.in",
    },
    5,
  );
  tl.to(
    [hero, seal],
    { x: "+=5", duration: 0.05, repeat: 5, yoyo: true, ease: "none" },
    5.22,
  );
  tl.fromTo(
    ring,
    { scale: 1, opacity: 0.8 },
    {
      scale: 2,
      opacity: 0,
      duration: 0.8,
      ease: "power2.out",
      immediateRender: false,
    },
    5.22,
  );
  tl.fromTo(
    vt,
    { opacity: 0, y: 8 },
    {
      immediateRender: false,
      opacity: 1,
      y: 0,
      duration: 0.4,
      ease: "power3.out",
    },
    5.35,
  );
  tl.to([hero, stamp, vt], { opacity: 0, duration: 0.4 }, 7.4);
  tl.set(deck[2], { opacity: 1 }, 7.8);
  tl.to(
    deck,
    { y: base, opacity: 1, duration: 0.7, ease: "power3.inOut" },
    7.8,
  );
  return tl;
}

/* Wing 03 Looksie: an eye snaps the screen, lays it over the approved baseline and boxes what changed */
export function looksie(svg: SVGSVGElement) {
  /* The Looksie mark: two ring eyes, with a faint pair slightly out of register */
  const flash = E(
    "rect",
    {
      x: -40,
      y: -40,
      width: 380,
      height: 500,
      fill: "currentColor",
      opacity: 0,
    },
    svg,
  );
  const ring = (p: SVGElement, cx: number, cy: number) =>
    E(
      "circle",
      {
        cx,
        cy,
        r: 28,
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 10,
      },
      p,
    );
  const ghost = E("g", { opacity: 0.28 }, svg);
  ring(ghost, 123, 81);
  const gEye = ring(ghost, 187, 81);
  const gWink = E(
    "path",
    {
      d: "M159 86 Q187 106 215 86",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 10,
      "stroke-linecap": "round",
      opacity: 0,
    },
    ghost,
  );
  const mark = E("g", {}, svg);
  ring(mark, 118, 76);
  const rEye = ring(mark, 182, 76);
  const wink = E(
    "path",
    {
      d: "M154 81 Q182 101 210 81",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 10,
      "stroke-linecap": "round",
      opacity: 0,
    },
    mark,
  );
  const fr = { x: 66, y: 150, w: 168, h: 236 };
  const screen = (p: SVGElement, ghost: boolean) => {
    const g = E("g", {}, p);
    const o = ghost
      ? {
          fill: "none",
          stroke: "currentColor",
          "stroke-width": 1.2,
          "stroke-dasharray": "4 4",
        }
      : null;
    E(
      "rect",
      {
        x: fr.x,
        y: fr.y,
        width: fr.w,
        height: fr.h,
        rx: 10,
        fill: ghost ? "none" : "currentColor",
        "fill-opacity": 0.05,
        stroke: "currentColor",
        "stroke-width": 1.5,
        "stroke-dasharray": ghost ? "4 4" : "none",
      },
      g,
    );
    E(
      "line",
      {
        x1: fr.x,
        x2: fr.x + fr.w,
        y1: 172,
        y2: 172,
        stroke: "currentColor",
        "stroke-width": 1,
        opacity: 0.5,
      },
      g,
    );
    const blk = (
      x: number,
      y: number,
      w: number,
      h: number,
      op: number,
      rx = 3,
    ) =>
      E(
        "rect",
        ghost
          ? { x, y, width: w, height: h, rx, ...o }
          : {
              x,
              y,
              width: w,
              height: h,
              rx,
              fill: "currentColor",
              "fill-opacity": op,
            },
        g,
      );
    blk(82, 186, 90, 9, 0.7, 2);
    const img = blk(82, 204, 136, ghost ? 54 : 70, 0.2, 4);
    blk(82, 288, 136, 6, 0.25, 2);
    blk(82, 300, 100, 6, 0.25, 2);
    blk(82, 316, 64, 36, 0.14);
    blk(154, 316, 64, 36, 0.14);
    const btn = blk(82, 362, ghost ? 88 : 136, 14, 0.8, 7);
    return { g, img, btn };
  };
  const base = screen(svg, true),
    cur = screen(svg, false);
  const box = (x: number, y: number, w: number, h: number, n: string) => {
    const len = 2 * (w + h);
    const r = E(
      "rect",
      {
        x,
        y,
        width: w,
        height: h,
        rx: 4,
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 1.8,
        "stroke-dasharray": len,
        "stroke-dashoffset": len,
      },
      svg,
    );
    const tg = E("g", { transform: `translate(${x + w},${y})` }, svg);
    const inner = E("g", {}, tg);
    E("circle", { r: 10, fill: "currentColor" }, inner);
    const t = E(
      "text",
      {
        y: 4,
        "text-anchor": "middle",
        "font-size": 11,
        "font-weight": 600,
        style: BG,
      },
      inner,
    );
    t.textContent = n;
    return { r, inner, len };
  };
  const b1 = box(74, 197, 152, 84, "1"),
    b2 = box(74, 355, 152, 28, "2");
  const ct = T(svg, 150, 412, "2 CHANGES FOUND", {
    size: 12,
    anchor: "middle",
  });
  const ok = T(svg, 150, 412, "APPROVED. NOTHING ELSE MOVED", {
    size: 12,
    anchor: "middle",
  });
  gsap.set(ok, { opacity: 0 });
  gsap.set([b1.inner, b2.inner], { scale: 0, transformOrigin: "50% 50%" });
  gsap.set(cur.g, { opacity: 0 });
  gsap.set(base.g, { opacity: 0 });
  gsap.set(ct, { opacity: 0 });
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.3 });
  tl.set([cur.img, cur.btn], { y: 0 }, 0)
    .set([b1.r, b2.r], { attr: { "stroke-dashoffset": b1.len }, opacity: 1 }, 0)
    .set(b2.r, { attr: { "stroke-dashoffset": b2.len } }, 0);
  tl.set(ghost, { x: 0, y: 0 }, 0)
    .set([rEye, gEye], { opacity: 1 }, 0)
    .set([wink, gWink], { opacity: 0 }, 0);
  /* The faint pair is a shadow: it sits on the side the eyes move toward, and lags a touch */
  tl.to(mark, { x: -10, duration: 0.5, ease: "power2.inOut" }, 0.2).to(
    ghost,
    { x: -20, duration: 0.55, ease: "power2.inOut" },
    0.24,
  );
  tl.to(mark, { x: 10, duration: 0.7, ease: "power2.inOut" }, 0.8).to(
    ghost,
    { x: 10, duration: 0.75, ease: "power2.inOut" },
    0.84,
  );
  tl.to(mark, { x: 0, duration: 0.4, ease: "power2.inOut" }, 1.6).to(
    ghost,
    { x: 0, duration: 0.45, ease: "power2.inOut" },
    1.64,
  );
  tl.to(
    [mark, ghost],
    {
      scaleY: 0.08,
      transformOrigin: "50% 50%",
      duration: 0.09,
      ease: "power3.in",
    },
    2.2,
  );
  tl.fromTo(
    flash,
    { opacity: 0.4 },
    { opacity: 0, duration: 0.6, ease: "power2.out", immediateRender: false },
    2.29,
  );
  tl.to([mark, ghost], { scaleY: 1, duration: 0.18, ease: "power3.out" }, 2.32);
  tl.fromTo(
    cur.g,
    { opacity: 0, y: -60, scale: 0.6, transformOrigin: "50% 50%" },
    {
      immediateRender: false,
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.75,
      ease: "power3.out",
    },
    2.35,
  );
  tl.fromTo(
    base.g,
    { opacity: 0, x: 36, y: 24 },
    {
      immediateRender: false,
      opacity: 0.6,
      x: 0,
      y: 0,
      duration: 0.9,
      ease: "power3.inOut",
    },
    3.3,
  );
  tl.to(
    [cur.img, cur.btn],
    { y: -6, duration: 0.3, ease: "power2.out", stagger: 0.15 },
    4.4,
  );
  tl.to(
    b1.r,
    { attr: { "stroke-dashoffset": 0 }, duration: 0.5, ease: "power2.inOut" },
    4.6,
  );
  tl.to(b1.inner, { scale: 1, duration: 0.3, ease: "back.out(3)" }, 5);
  tl.to(
    b2.r,
    { attr: { "stroke-dashoffset": 0 }, duration: 0.4, ease: "power2.inOut" },
    5,
  );
  tl.to(b2.inner, { scale: 1, duration: 0.3, ease: "back.out(3)" }, 5.35);
  tl.fromTo(
    ct,
    { opacity: 0, y: 6 },
    { immediateRender: false, opacity: 1, y: 0, duration: 0.4 },
    5.5,
  );
  tl.to(ct, { opacity: 0, duration: 0.25 }, 6.9);
  tl.fromTo(
    ok,
    { opacity: 0, y: 6 },
    { opacity: 1, y: 0, duration: 0.35, immediateRender: false },
    7.1,
  );
  tl.to(ghost, { x: -5, y: -5, duration: 0.5, ease: "power3.inOut" }, 7);
  tl.set([rEye, gEye], { opacity: 0 }, 7.55)
    .set([wink, gWink], { opacity: 1 }, 7.55)
    .set([rEye, gEye], { opacity: 1 }, 7.95)
    .set([wink, gWink], { opacity: 0 }, 7.95);
  tl.to([cur.g, base.g, b1.r, b2.r, ok], { opacity: 0, duration: 0.45 }, 9);
  tl.to([b1.inner, b2.inner], { scale: 0, duration: 0.3 }, 9);
  tl.to(ghost, { x: 0, y: 0, duration: 0.5, ease: "power3.inOut" }, 9.2);
  return tl;
}

/* Wing 04 Teardowns: a screen pinned like a specimen, redlined, pulled apart, fixed and put back */
export function teardowns(svg: SVGSVGElement) {
  const grid = E("g", { opacity: 0.08 }, svg);
  for (let x = 20; x <= 280; x += 20)
    E(
      "line",
      {
        x1: x,
        x2: x,
        y1: 30,
        y2: 392,
        stroke: "currentColor",
        "stroke-width": 1,
      },
      grid,
    );
  for (let y = 30; y <= 390; y += 20)
    E(
      "line",
      {
        x1: 20,
        x2: 280,
        y1: y,
        y2: y,
        stroke: "currentColor",
        "stroke-width": 1,
      },
      grid,
    );
  const rul = E("g", { opacity: 0.55 }, svg);
  E(
    "line",
    {
      x1: 20,
      x2: 280,
      y1: 16,
      y2: 16,
      stroke: "currentColor",
      "stroke-width": 1,
    },
    rul,
  );
  for (let x = 20; x <= 280; x += 10)
    E(
      "line",
      {
        x1: x,
        x2: x,
        y1: 16,
        y2: x % 50 == 20 ? 24 : 20,
        stroke: "currentColor",
        "stroke-width": 1,
      },
      rul,
    );
  T(svg, 20, 412, "SPECIMEN 04", { op: 0.6 });
  T(svg, 280, 412, "FIG. A", { anchor: "end", op: 0.6 });
  const frame = E(
    "rect",
    {
      x: 90,
      y: 52,
      width: 120,
      height: 256,
      rx: 18,
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 1.5,
      "stroke-dasharray": 760,
      "stroke-dashoffset": 760,
    },
    svg,
  );
  const notch = E(
    "rect",
    {
      x: 132,
      y: 60,
      width: 36,
      height: 6,
      rx: 3,
      fill: "currentColor",
      opacity: 0.4,
    },
    svg,
  );
  const plate = (g: SVGElement) =>
    E(
      "rect",
      {
        x: 98,
        y: 74,
        width: 104,
        height: 226,
        rx: 9,
        fill: "currentColor",
        "fill-opacity": 0.03,
        stroke: "currentColor",
        "stroke-width": 1,
        "stroke-dasharray": "3 4",
        opacity: 0.6,
      },
      g,
    );
  const L1 = E("g", {}, svg),
    L2 = E("g", {}, svg),
    L3 = E("g", {}, svg);
  const plates = [plate(L1), plate(L2), plate(L3)];
  const R = (
    p: SVGElement,
    x: number,
    y: number,
    w: number,
    h: number,
    op: number,
    rx = 3,
  ) =>
    E(
      "rect",
      {
        x,
        y,
        width: w,
        height: h,
        rx,
        fill: "currentColor",
        "fill-opacity": op,
      },
      p,
    );
  R(L1, 106, 86, 56, 8, 0.65, 2);
  R(L1, 180, 86, 14, 8, 0.35, 2);
  R(L1, 106, 284, 88, 1.5, 0.3, 0);
  R(L2, 106, 104, 88, 66, 0.18, 4);
  R(L2, 106, 180, 88, 6, 0.3, 2);
  R(L2, 106, 192, 62, 6, 0.3, 2);
  R(L2, 106, 208, 42, 34, 0.14);
  R(L2, 152, 208, 42, 34, 0.14);
  const bA = R(L3, 106, 258, 42, 14, 0.8),
    bB = R(L3, 152, 258, 42, 14, 0.8);
  const red = E(
    "path",
    {
      d: "M98 258 C100 240 204 240 206 262 C208 286 104 290 98 272 C95 262 104 252 122 250",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2.4,
      "stroke-linecap": "round",
    },
    L3,
  );
  const lead = E(
    "line",
    {
      x1: 150,
      y1: 286,
      x2: 150,
      y2: 322,
      stroke: "currentColor",
      "stroke-width": 1.2,
    },
    L3,
  );
  const n1 = T(svg, 150, 338, "TAP TARGETS TOO SMALL", {
    anchor: "middle",
    size: 10,
  });
  const dim = E("g", {}, svg);
  E(
    "line",
    {
      x1: 216,
      x2: 216,
      y1: 240,
      y2: 280,
      stroke: "currentColor",
      "stroke-width": 1.2,
    },
    dim,
  );
  E(
    "line",
    {
      x1: 212,
      x2: 220,
      y1: 240,
      y2: 240,
      stroke: "currentColor",
      "stroke-width": 1.2,
    },
    dim,
  );
  E(
    "line",
    {
      x1: 212,
      x2: 220,
      y1: 280,
      y2: 280,
      stroke: "currentColor",
      "stroke-width": 1.2,
    },
    dim,
  );
  T(dim, 224, 270, "48", { size: 10, ls: "0" });
  const n2 = T(svg, 150, 338, "FIXED: 48PX TARGETS, SPACED", {
    anchor: "middle",
    size: 10,
  });
  const rl = red.getTotalLength ? red.getTotalLength() : 360;
  red.setAttribute("stroke-dasharray", String(rl));
  const L = [L1, L2, L3],
    content = [...L];
  gsap.set(content, { opacity: 0 });
  gsap.set([n1, n2, dim, lead], { opacity: 0 });
  gsap.set(red, { attr: { "stroke-dashoffset": rl } });
  gsap.set(plates, { opacity: 0 });
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.3 });
  tl.set(bA, { attr: { y: 258, width: 42, height: 14, rx: 3 } }, 0)
    .set(
      bB,
      {
        attr: {
          x: 152,
          y: 258,
          width: 42,
          height: 14,
          rx: 3,
          "fill-opacity": 0.8,
        },
      },
      0,
    )
    .set(red, { opacity: 1, attr: { "stroke-dashoffset": rl } }, 0)
    .set(frame, { opacity: 1, attr: { "stroke-dashoffset": 760 } }, 0)
    .set(notch, { opacity: 0.4 }, 0);
  tl.to(
    frame,
    { attr: { "stroke-dashoffset": 0 }, duration: 1, ease: "power2.inOut" },
    0,
  );
  tl.to(content, { opacity: 1, duration: 0.5, stagger: 0.1 }, 0.6);
  tl.to(
    red,
    { attr: { "stroke-dashoffset": 0 }, duration: 0.7, ease: "power2.inOut" },
    1.5,
  );
  tl.to(lead, { opacity: 1, duration: 0.2 }, 2.1).to(
    n1,
    { opacity: 1, duration: 0.3 },
    2.2,
  );
  tl.to([n1, lead], { opacity: 0, duration: 0.25 }, 3.1);
  tl.to(plates, { opacity: 1, duration: 0.3 }, 3.1);
  tl.to([frame, notch], { opacity: 0.2, duration: 0.4 }, 3.1);
  tl.to(L1, { x: -44, y: -40, duration: 0.8, ease: "power3.inOut" }, 3.2);
  tl.to(L3, { x: 44, y: 40, duration: 0.8, ease: "power3.inOut" }, 3.2);
  tl.to(red, { opacity: 0, duration: 0.3 }, 4.3);
  tl.to(
    bA,
    {
      attr: { y: 240, width: 88, height: 18, rx: 5 },
      duration: 0.55,
      ease: "power3.inOut",
    },
    4.4,
  );
  tl.to(
    bB,
    {
      attr: {
        x: 106,
        y: 262,
        width: 88,
        height: 18,
        rx: 5,
        "fill-opacity": 0.28,
      },
      duration: 0.55,
      ease: "power3.inOut",
    },
    4.5,
  );
  tl.to([L1, L3], { x: 0, y: 0, duration: 0.45, ease: "power4.in" }, 5.3);
  tl.to(plates, { opacity: 0, duration: 0.2 }, 5.7);
  tl.to([frame, notch], { opacity: 1, duration: 0.2 }, 5.7);
  tl.to(
    [L1, L2, L3],
    { y: "+=3", duration: 0.06, yoyo: true, repeat: 1, ease: "none" },
    5.75,
  );
  tl.to(dim, { opacity: 1, duration: 0.3 }, 6).to(
    n2,
    { opacity: 1, duration: 0.3 },
    6.1,
  );
  tl.to(
    [content, dim, n2, frame, notch].flat(),
    { opacity: 0, duration: 0.45 },
    8.6,
  );
  return tl;
}
