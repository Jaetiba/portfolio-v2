import type { Ref } from "react";
import { RollLabel } from "../../app/Buttons";
import s from "./MenuToggle.module.css";

type Props = {
  variant: "menu" | "close";
  onClick: () => void;
  expanded: boolean;
  controls: string;
  ref?: Ref<HTMLButtonElement>;
};

export default function MenuToggle({
  variant,
  onClick,
  expanded,
  controls,
  ref,
}: Props) {
  const open = variant === "menu";
  return (
    <button
      type="button"
      ref={ref}
      className={s.toggle}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
    >
      <span className={s.icon} aria-hidden="true">
        {open ? (
          <>
            <i />
            <i />
          </>
        ) : (
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M5 5l12 12" />
            <path d="M17 5L5 17" />
          </svg>
        )}
      </span>
      <RollLabel label={open ? "Menu" : "Close"} />
      <span className={s.hidden}>{open ? "Open menu" : "Close menu"}</span>
    </button>
  );
}
