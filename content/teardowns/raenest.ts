import { compare, photo, todo, type Teardown } from "../museum";
export const raenest: Teardown = {
  slug: "raenest",
  title: "Raenest",
  date: "TODO",
  medium: "UX teardown",
  caption: "Knowing where a transfer is",
  note: "Knowing where a transfer is",
  change: "Transfer tracking and a status glossary.",
  hero: { type: "image", src: "raenest-after", title: "Transfer details" },
  walls: [
    {
      ...todo("Problem"),
      exhibit: photo("Original transfer details", "raenest-before"),
    },
    {
      part: "Constraints",
      heading: "The cost of status updates",
      body: [
        "After my first version, Jesmiel, a designer at Raenest, told me detailed status updates aren’t shown because of API call costs.",
      ],
      exhibit: photo("First version", "raenest-after"),
    },
    { ...todo("Decisions"), exhibit: compare("Transfer progress", "raenest") },
    {
      ...todo("Decisions"),
      heading: "Status glossary",
      exhibit: photo("What each status means", "glossary"),
    },
    todo("Trade-offs"),
    todo("Outcome"),
    { ...todo("Reflection"), heading: "Asking Jesmiel for feedback" },
  ],
};
