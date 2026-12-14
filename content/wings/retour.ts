import { photo, todo, wings, type Study } from "../museum";
export const retour: Study = {
  ...wings[0],
  status: "In progress",
  date: "2026",
  facts: {
    Role: "Co-founder, designer",
    Timeline: "TODO",
    Tools: "Figma",
  },
  hero: photo("Retour · Opening screens", "retour"),
  walls: [
    todo("Problem"),
    todo("Constraints"),
    {
      ...todo("Decisions"),
      exhibit: {
        type: "live",
        still: "refund-journey.png",
        wing: 0,
        title: "Refund journey",
      },
    },
    todo("Trade-offs"),
    todo("Outcome"),
    todo("Reflection"),
  ],
};
