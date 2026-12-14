import { MinorButton } from "../Buttons";
import s from "./gallery.module.css";

export function TopBar({
  href,
  back,
  label,
}: {
  href: string;
  back: string;
  label: string;
}) {
  return (
    <header className={s.bar}>
      <MinorButton label={back} href={href} journey back />
      <span className="label">{label}</span>
    </header>
  );
}
export function Tubes() {
  return (
    <div className={s.tubes} aria-hidden="true">
      {[0, 1, 2].map((n) => (
        <span key={n}>
          <i />
        </span>
      ))}
    </div>
  );
}
