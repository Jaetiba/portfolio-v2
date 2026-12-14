"use client";
import { useEffect } from "react";

export function travel(href: string) {
  const root = document.documentElement;
  if (root.hasAttribute("data-leaving")) return;
  root.setAttribute("data-leaving", "");
  const go = () => window.location.assign(href);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) go();
  else window.setTimeout(go, 500);
}

export function useJourney(back?: string) {
  useEffect(() => {
    function restore() {
      document.documentElement.removeAttribute("data-leaving");
    }
    function follow(event: MouseEvent) {
      const link = (event.target as Element).closest<HTMLAnchorElement>(
        "a[data-journey]",
      );
      if (
        !link ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      event.preventDefault();
      travel(link.href);
    }
    function escape(event: KeyboardEvent) {
      if (
        back &&
        event.key === "Escape" &&
        !document.querySelector("#guide:not([hidden])")
      )
        travel(back);
    }
    window.addEventListener("pageshow", restore);
    document.addEventListener("click", follow);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("pageshow", restore);
      document.removeEventListener("click", follow);
      document.removeEventListener("keydown", escape);
    };
  }, [back]);
}
