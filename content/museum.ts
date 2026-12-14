export const wings = [
  {
    slug: "retour",
    number: "01",
    angle: 38,
    title: "Retour",
    medium: "Figma",
    kind: "Fintech · faster airline ticket refunds",
    note: "A Nigerian fintech that gets airline ticket refunds paid faster. I co-founded it and design it.",
  },
  {
    slug: "zenvyra",
    number: "02",
    angle: 62,
    title: "Zenvyra",
    medium: "Figma",
    kind: "Proptech · trust and verification",
    note: "How do you get strangers to trust an agent they have never met?",
  },
  {
    slug: "looksie",
    number: "03",
    angle: 118,
    title: "Looksie",
    medium: "Node.js, Playwright, React",
    kind: "Open-source GitHub Action · design and code",
    note: "A free GitHub Action that shows what a pull request changed on screen, so you can approve a visual change by looking at it.",
  },
  {
    slug: "teardowns",
    number: "04",
    angle: 142,
    title: "Teardowns",
    medium: "Three redesigns",
    kind: "Shuttlers, Carbon and Raenest",
    note: "Three apps I took apart and put back together. Each one solves a single UX problem.",
  },
] as const;
export const parts = [
  "Problem",
  "Constraints",
  "Decisions",
  "Trade-offs",
  "Outcome",
  "Reflection",
] as const;
export type Exhibit = { title: string } & (
  | { type: "image"; src: string }
  | { type: "compare"; before: string; after: string }
  | { type: "live"; wing: number; still: string }
  | { type: "video"; src: string }
  | { type: "todo" }
);
export type Wall = {
  part: (typeof parts)[number];
  heading: string;
  body: string[];
  exhibit: Exhibit;
};
export type Study = {
  slug: string;
  title: string;
  note: string;
  medium: string;
  date: string;
  number?: string;
  status?: "Shipped" | "Client work" | "In progress";
  kind?: string;
  caption?: string;
  facts?: Partial<
    Record<"Role" | "Timeline" | "Team" | "Tools" | "Year", string>
  >;
  hero: Exhibit;
  walls: Wall[];
};
export type Teardown = Study & {
  caption: string;
  change: string;
  hero: { type: "image"; src: string; title: string };
};
export const photo = (title: string, src: string): Exhibit => ({
  type: "image",
  title,
  src,
});
export const compare = (title: string, slug: string): Exhibit => ({
  type: "compare",
  title,
  before: slug + "-before",
  after: slug + "-after",
});
export const todo = (part: Wall["part"]): Wall => ({
  part,
  heading: "TODO · " + part,
  body: ["TODO · Add the designer’s account."],
  exhibit: { type: "todo", title: part + " exhibit" },
});
