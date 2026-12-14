import Image from "next/image";
import { notFound } from "next/navigation";
import { parts, type Study, type Exhibit } from "../../content/museum";
import { summaryOf, yearOf } from "../../content/reading";
import { MinorButton } from "../Buttons";
import ReadingNav from "./ReadingNav";
import s from "./reading.module.css";

export type RouteProps = { params: Promise<{ slug: string }> };

export function findStudy(items: Study[], slug: string) {
  return items.find((item) => item.slug === slug) ?? notFound();
}

function Artwork({ piece }: { piece: Exhibit }) {
  if (piece.type === "todo") return null;
  function image(src: string, alt: string) {
    return (
      <Image
        src={"/exhibits/" + src}
        alt={alt}
        width={1360}
        height={900}
        sizes="(max-width: 740px) 92vw, 680px"
      />
    );
  }
  return (
    <figure>
      {piece.type === "compare" && (
        <div className={s.compare}>
          {image(piece.before + ".webp", "Before: " + piece.title)}
          {image(piece.after + ".webp", "After: " + piece.title)}
        </div>
      )}
      {piece.type === "image" && image(piece.src + ".webp", piece.title)}
      {piece.type === "video" && (
        <video
          controls
          preload="metadata"
          src={piece.src}
          aria-label={piece.title}
        />
      )}
      {piece.type === "live" && image(piece.still, piece.title)}
      <figcaption>{piece.title}</figcaption>
    </figure>
  );
}

export default function ReadingPage({
  study,
  items,
  teardown = false,
}: {
  study: Study;
  items: Study[];
  teardown?: boolean;
}) {
  const { title, slug, walls, facts } = study;
  const next = items[(items.indexOf(study) + 1) % items.length];
  const path = (teardown ? "teardowns/" : "") + slug;
  const outcome = walls.find((w) => w.part === "Outcome")?.heading;
  const wordCount =
    walls
      .flatMap((w) => w.body)
      .filter((p) => !p.startsWith("TODO"))
      .join(" ")
      .match(/\S+/g)?.length ?? 0;
  const details = Object.entries({
    Role: facts?.Role,
    Timeline: facts?.Timeline,
    Team: facts?.Team,
    Tools: facts?.Tools,
    Year: yearOf(study),
  }).filter(([, value]) => value && !value.startsWith("TODO"));
  return (
    <main className={s.page}>
      <article className={s.article}>
        <ReadingNav />
        <MinorButton label="Back to index" back href="/" />
        <header>
          <h1>{title}</h1>
          <p className={s.summary}>{summaryOf(study)}</p>
          {study.note !== summaryOf(study) && <p>{study.note}</p>}
          <p className={s.time}>
            {Math.max(1, Math.ceil(wordCount / 230))} min read
          </p>
          {details.length > 0 && (
            <dl>
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="label">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {outcome && !outcome.startsWith("TODO") && (
            <p className={s.outcome}>{outcome}</p>
          )}
        </header>
        {parts.map((part) => (
          <section key={part} id={part.toLowerCase()}>
            <h2>{part}</h2>
            {walls
              .filter((w) => w.part === part)
              .map(({ heading, body, exhibit }, i) => (
                <div key={i}>
                  {heading && !heading.startsWith("TODO") && <h3>{heading}</h3>}
                  {body.map((paragraph, j) => (
                    <p key={j}>{paragraph}</p>
                  ))}
                  <Artwork piece={exhibit} />
                </div>
              ))}
          </section>
        ))}
        <footer>
          <MinorButton
            label="View this in the museum"
            href={"/wings/" + path}
          />
          <MinorButton
            label="Next case study"
            href={"/work/" + (teardown ? "teardowns/" : "") + next.slug}
          />
        </footer>
      </article>
    </main>
  );
}
