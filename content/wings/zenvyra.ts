import { photo, todo, wings, type Study } from "../museum";
export const zenvyra: Study = {
  ...wings[1],
  status: "Client work",
  date: "2026",
  facts: { Role: "TODO", Timeline: "TODO", Tools: "Figma" },
  hero: photo("Zenvyra · Home page", "zenvyra"),
  walls: [
    todo("Problem"),
    todo("Constraints"),
    { ...todo("Decisions"), exhibit: photo("Agent directory", "directory") },
    todo("Trade-offs"),
    todo("Outcome"),
    todo("Reflection"),
  ],
};
