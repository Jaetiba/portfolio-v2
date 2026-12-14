import type { ReactNode } from "react";
import s from "./frame.module.css";

export default function AntiqueFrame({
  variant = "ebony",
  children,
}: {
  variant?: "ebony" | "silver";
  children: ReactNode;
}) {
  return (
    <span className={s.frame} data-variant={variant}>
      <span className={s.slip}>
        <span className={s.artwork}>{children}</span>
      </span>
    </span>
  );
}
