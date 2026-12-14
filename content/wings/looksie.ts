import { todo, wings, type Study } from "../museum";
export const looksie: Study = {
  ...wings[2],
  status: "In progress",
  date: "2026",
  facts: {
    Role: "Product, design and engineering",
    Timeline: "TODO",
    Tools: wings[2].medium,
  },
  hero: {
    type: "live",
    still: "looksie.png",
    wing: 2,
    title: "Looksie · Visual comparison",
  },
  walls: [
    todo("Problem"),
    todo("Constraints"),
    todo("Decisions"),
    todo("Trade-offs"),
    todo("Outcome"),
    todo("Reflection"),
  ],
};
