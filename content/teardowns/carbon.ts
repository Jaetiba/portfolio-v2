import { compare, photo, type Teardown } from "../museum";
// Source: https://nifemiadetiba.com/work/carbon-teardown
export const carbon: Teardown = {
  slug: "carbon",
  title: "Carbon",
  date: "2026",
  medium: "UX teardown",
  caption: "Moving money between accounts",
  note: "Loan limit drops come with no explanation, so users can’t tell why it happened or what to do.",
  change: "A badge shows the deduction and a line explains how to recover it.",
  hero: {
    type: "image",
    src: "carbon-after",
    title: "Loan dashboard · Redesign",
  },
  walls: [
    {
      part: "Problem",
      heading: "Why did my limit just drop?",
      body: [
        "The loan dashboard showed the new limit without explaining what changed.",
        "Recurring app store complaints about unexplained cuts prompted this teardown.",
      ],
      exhibit: photo("Original loan dashboard", "carbon-before"),
    },
    {
      part: "Constraints",
      heading: "Working from reviews",
      body: [
        "Solo, unsolicited teardown, done in under a day.",
        "I had no data from Carbon.",
      ],
      exhibit: photo("Existing loan limit", "carbon-before"),
    },
    {
      part: "Decisions",
      heading: "Explain the deduction where it happens",
      body: [
        "I added a pill showing how much the limit was reduced, with a short line on why and how to raise it back.",
        "The dashboard shows the exact amount removed directly next to the loan limit.",
      ],
      exhibit: compare("The limit before and after", "carbon"),
    },
    {
      part: "Trade-offs",
      heading: "A badge or a warning icon?",
      body: [
        "I rejected a warning icon next to the limit. It cluttered the UI.",
        "The badge makes the amount visible at a glance.",
      ],
      exhibit: photo("Limit deduction badge", "carbon-after"),
    },
    {
      part: "Outcome",
      heading: "An untested redesign",
      body: [
        "Untested and unsolicited. I have no data from Carbon, so nothing here is measured.",
        "I would release it to a small group of users first.",
      ],
      exhibit: photo("Proposed dashboard", "carbon-after"),
    },
    {
      part: "Reflection",
      heading: "Start with a walkthrough",
      body: [
        "I would start with interviews and a walkthrough of how the app handles limit reductions.",
        "Reviews alone can’t tell me exactly how people feel.",
      ],
      exhibit: photo("Loan dashboard", "carbon-before"),
    },
  ],
};
