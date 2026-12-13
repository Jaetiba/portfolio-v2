import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import s from "./buttons.module.css";

type Props = {
  label: string;
  href: string;
  dark?: boolean;
};

export function MainButton({ label, href, dark }: Props) {
  return (
    <a href={href} data-dark={dark} className={s.main}>
      {label}
      <ArrowRight size={18} aria-hidden />
    </a>
  );
}

export function RollLabel({ label }: { label: string }) {
  return (
    <span className={s.roll} aria-hidden="true">
      {Array.from(label, (character, index) => (
        <span
          key={index}
          data-c={character}
          style={{ transitionDelay: `${index * 18}ms` }}
        >
          {character}
        </span>
      ))}
    </span>
  );
}

export function MinorButton({
  label,
  href,
  dark,
  download = false,
}: Props & { download?: boolean }) {
  const Icon = download ? Download : ArrowRight;
  return (
    <a
      href={href}
      download={download}
      aria-label={label}
      data-dark={dark}
      className={s.minor}
    >
      <span className={s.staticLabel}>{label}</span>
      <RollLabel label={label} />
      <span className={s.icons} aria-hidden="true">
        <Icon size={18} />
        <Icon size={18} />
      </span>
    </a>
  );
}

export function TextLink({
  label,
  href,
  external = false,
}: Props & { external?: boolean }) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <a
      className={s.link}
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener" : undefined}
    >
      <span>{label}</span>
      <Icon size={17} aria-hidden />
    </a>
  );
}
