import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RollLabel } from "./Buttons";
import { home, cv, booking, email, profiles } from "../content/site";
import { studies } from "../content/wings";
import { teardowns } from "../content/teardowns";
import { summaryOf, yearOf } from "../content/reading";
import type { Study } from "../content/museum";
import s from "./index.module.css";

export const metadata = {
  title: "Nifemi Adetiba, product designer",
  description: home.description || home.role,
};

const contacts = [
  ["CV", cv],
  ["Book a call", booking],
  ["Email", "mailto:" + email],
  ["LinkedIn", profiles.LinkedIn],
  ["X", profiles.X],
] as const;

function Contacts({ location }: { location: string }) {
  return (
    <nav aria-label={location + " contacts"} className={s.contacts}>
      {contacts.map(([label, href]) => (
        <a key={label} href={href} aria-label={label}>
          <RollLabel label={label} />
        </a>
      ))}
    </nav>
  );
}

function List({
  title,
  items,
  teardown = false,
}: {
  title: string;
  items: Study[];
  teardown?: boolean;
}) {
  return (
    <section>
      <h2 className="label">{title}</h2>
      <ul>
        {items.map((study) => (
          <li key={study.slug}>
            <Link
              className={s.row}
              href={(teardown ? "/work/teardowns/" : "/work/") + study.slug}
              prefetch={false}
            >
              <span className={s.copy}>
                <strong>{study.title}</strong>
                <span>{summaryOf(study)}</span>
              </span>
              <span className={s.meta}>
                {yearOf(study)}
                <span className={"label " + s.tag}>
                  {teardown ? "Teardown" : study.status}
                </span>
              </span>
              <ArrowUpRight size={18} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Index() {
  return (
    <main className={s.page}>
      <div className={s.column}>
        <header>
          <h1>{home.name}</h1>
          <p className={s.role}>{home.role}</p>
          {!home.intro.startsWith("TODO:") && (
            <p className={s.intro}>{home.intro}</p>
          )}
          <Contacts location="Header" />
          <p className={"label " + s.status}>{home.status}</p>
        </header>
        <List title="Work" items={studies} />
        <List title="Teardowns" items={teardowns} teardown />
        <section>
          <h2 className="label">Also</h2>
          <Link href="/museum" prefetch={false} className={s.row}>
            <span className={s.copy}>
              <strong>Walk the museum</strong>
              <span>
                The same work, laid out as a museum you can walk through. Best
                on a laptop.
              </span>
            </span>
            <Image src="/museum-still.jpg" alt="" width={120} height={80} />
            <ArrowUpRight size={18} aria-hidden />
          </Link>
        </section>
        <footer>
          <span>{home.name}</span>
          <Contacts location="Footer" />
        </footer>
      </div>
    </main>
  );
}
