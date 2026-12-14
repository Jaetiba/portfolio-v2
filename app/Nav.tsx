import { useEffect, useRef, useState } from "react";
import MenuToggle from "../components/nav/MenuToggle";
import { Copy } from "lucide-react";
import { MainButton, MinorButton, RollLabel, TextLink } from "./Buttons";
import WingCards from "./WingCards";
import s from "./nav.module.css";

import { email, profiles, cv, booking } from "../content/site";
import Link from "next/link";

function IndexLink() {
  return (
    <Link href="/" className={s.index} aria-label="Index">
      <RollLabel label="Index" />
    </Link>
  );
}

function Actions({ dark = false }: { dark?: boolean }) {
  return (
    <div className={s.actions}>
      <MinorButton dark={dark} label="Download CV" href={cv} download />
      <MainButton dark={dark} label="Book a call" href={booking} />
    </div>
  );
}

function Contact() {
  const [status, setStatus] = useState("");
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Copied");
    } catch {
      setStatus("Copy unavailable");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), 2000);
  }
  return (
    <div className={s.strip}>
      <p>
        Open to product design roles, freelance work and a good conversation.
      </p>
      <nav aria-label="Contact">
        <div className={s.email}>
          <button
            id="copy-email"
            aria-label="Copy email address"
            aria-labelledby="copy-email contact-email"
            onClick={copy}
          >
            <span id="contact-email">{email}</span>
            <Copy size={14} aria-hidden />
          </button>
          <span role="status">{status}</span>
        </div>
        <span className={s.divider} aria-hidden="true" />
        {Object.entries(profiles).map(([label, href]) => (
          <TextLink key={label} label={label} href={href} external />
        ))}
      </nav>
    </div>
  );
}

export function EntranceNav({
  open,
  past,
  show,
  trigger,
}: {
  open: boolean;
  past: boolean;
  show: () => void;
  trigger: React.RefObject<HTMLButtonElement | null>;
}) {
  return (
    <header className={s.row}>
      <div className={s.controls} data-fixed={past}>
        <MenuToggle
          variant="menu"
          ref={trigger}
          expanded={open}
          controls="menu"
          onClick={show}
        />
        <IndexLink />
      </div>
      <Actions dark />
    </header>
  );
}

export function MenuPanel({
  open,
  close,
  panel,
}: {
  open: boolean;
  close: () => void;
  panel: React.RefObject<HTMLElement | null>;
}) {
  return (
    <nav
      id="menu"
      ref={panel}
      className={s.menu}
      aria-label="Portfolio"
      aria-hidden={!open}
      inert={!open}
    >
      <div className={s.sheet}>
        <h1 className={s.menuTitle}>Portfolio menu</h1>
        <div className={s.row}>
          <MenuToggle
            variant="close"
            expanded={open}
            controls="menu"
            onClick={close}
          />
          <IndexLink />
          <Actions />
        </div>
        <WingCards open={open} />
        <Contact />
      </div>
    </nav>
  );
}
