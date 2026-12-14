"use client";
import { useState } from "react";
import {
  MotionConfig,
  useMotionValue,
  useMotionValueEvent,
} from "framer-motion";
import { Progress } from "../progress";
import { ChevronUp } from "lucide-react";
import { usePageMenu } from "../usePageMenu";
import Hallway from "../hallway/Hallway";
import { useJourney } from "../journey";
import { EntranceNav, MenuPanel } from "../Nav";
import s from "../nav.module.css";

export default function Page() {
  useJourney();
  const { height, open, panel, close, page, offset, trigger, show } =
    usePageMenu();
  const [past, setPast] = useState(false);
  const progress = useMotionValue(0);
  useMotionValueEvent(progress, "change", () => setPast(window.scrollY >= 24));
  return (
    <MotionConfig reducedMotion="user">
      <Progress.Provider value={progress}>
        <main className={s.home} style={{ height }}>
          <MenuPanel open={open} panel={panel} close={close} />
          <div ref={page} className={s.page} data-open={open}>
            <div inert={open} className={s.contents} style={{ top: offset }}>
              <EntranceNav
                open={open}
                past={past}
                trigger={trigger}
                show={show}
              />
              <Hallway menuOpen={open} />
            </div>
            {open && (
              <button className={s.returnPage} onClick={close}>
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
