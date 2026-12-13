import { useEffect, useRef, useState } from "react";
import { Copy, X } from "lucide-react";
import { MainButton, MinorButton, TextLink } from "./Buttons";
import WingCards from "./WingCards";
import s from "./nav.module.css";

const email = "nadetiba@gmail.com";
const profiles = {
  LinkedIn: "https://linkedin.com/in/nifemi-adetiba-b17476321",
  Contra:
    "https://contra.com/jaetiba_mmfieswk?referralExperimentNid=DEFAULT_REFERRAL_PROGRAM&referrerUsername=jaetiba_mmfieswk",
  X: "https://x.com/nifemi_adetiba",
  Instagram: "https://www.instagram.com/bakedbynifemi/",
};

function Actions({ dark = false }: { dark?: boolean }) {
  return (
    <div className={s.actions}>
      <MinorButton
        dark={dark}
        label="Download CV"
        href="/Nifemi_Adetiba_CV.pdf"
        download
      />
      <MainButton
        dark={dark}
        label="Book a call"
        href="https://calendly.com/nadetiba/30min"
      />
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
      <button
        className={s.toggle}
        data-fixed={past}
        ref={trigger}
        aria-expanded={open}
        aria-controls="menu"
        onClick={show}
      >
        <span className={s.burger} />
        Menu
      </button>
      <Actions dark />
    </header>
  );
}

export function MenuPanel({
  open,
  close,
  visitWing,
  panel,
}: {
  open: boolean;
  close: () => void;
  visitWing: () => void;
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
          <button
            className={s.toggle}
            aria-expanded={open}
            aria-controls="menu"
            onClick={close}
          >
            <X size={22} />
            Close
          </button>
          <Actions />
        </div>
        <WingCards open={open} visitWing={visitWing} />
        <Contact />
      </div>
    </nav>
  );
}
