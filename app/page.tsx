"use client";
import { useRef, useState } from "react";
import { MotionConfig, useScroll, useMotionValueEvent } from "framer-motion";
import { Progress } from "./progress";
import { ChevronUp } from "lucide-react";
import { usePageMenu } from "./usePageMenu";
import Hero from "./Hero";
import { EntranceNav, MenuPanel } from "./Nav";
import s from "./nav.module.css";

export default function Page() {
  const entrance = useRef<HTMLElement>(null);
  const menu = usePageMenu();
  const [past, setPast] = useState(false);
  const { scrollYProgress } = useScroll({
    target: entrance,
    offset: ["start start", "end start"],
  });
  useMotionValueEvent(scrollYProgress, "change", (value) =>
    setPast(value >= 1),
  );
  return (
    <MotionConfig reducedMotion="user">
      <Progress.Provider value={scrollYProgress}>
        <main className={s.home} style={{ height: menu.height }}>
          <MenuPanel
            open={menu.open}
            panel={menu.panel}
            close={menu.close}
            visitWing={menu.visitWing}
          />
          <div ref={menu.page} className={s.page} data-open={menu.open}>
            <div
              inert={menu.open}
              className={s.contents}
              style={{ top: menu.offset }}
            >
              <section id="entrance" ref={entrance} className={s.entrance}>
                <EntranceNav
                  open={menu.open}
                  past={past}
                  trigger={menu.trigger}
                  show={menu.show}
                />
                <Hero />
              </section>
              <section id="hallway" style={{ height: "300vh" }}>
                {/* The 3D hallway goes here. */}
              </section>
            </div>
            {menu.open && (
              <button className={s.returnPage} onClick={menu.close}>
                <span className={s.back}>
                  <ChevronUp size={16} />
                  Back to home
                </span>
              </button>
            )}
          </div>
        </main>
      </Progress.Provider>
    </MotionConfig>
  );
}
