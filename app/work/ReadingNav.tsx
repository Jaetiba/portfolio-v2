"use client";
import { useEffect, useRef, useState } from "react";
import { parts } from "../../content/museum";
import s from "./reading.module.css";

export default function ReadingNav() {
  const nav = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const article = nav.current!.parentElement!;
    const sections = Array.from(article.querySelectorAll("section"));
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add(s.reveal);
          reveal.unobserve(entry.target);
        }
    });
    article.querySelectorAll("h1,h2").forEach((h) => reveal.observe(h));
    function update() {
      const index = sections.findLastIndex(
        (el) => el.getBoundingClientRect().top <= innerHeight * 0.32,
      );
      const end =
        scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      setCurrent(end ? sections.length - 1 : Math.max(0, index));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      reveal.disconnect();
    };
  }, []);
  return (
    <nav className={s.contents} aria-label="Contents" ref={nav}>
      {parts.map((part, i) => (
        <a
          key={part}
          href={"#" + part.toLowerCase()}
          aria-current={current === i ? "location" : undefined}
        >
          {part}
        </a>
      ))}
    </nav>
  );
}
