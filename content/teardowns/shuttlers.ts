import { todo, compare, photo, type Teardown } from "../museum";
// Source: https://nifemiadetiba.com/work/shuttlers-teardown
export const shuttlers: Teardown = {
  slug: "shuttlers",
  title: "Shuttlers",
  date: "October 2026",
  medium: "UX teardown",
  caption: "Booking a seat on a shared bus",
  note: "What should a bus app say when it can’t tell where the bus is?",
  change: "An arrival range, a signal lost state and a way to rebook.",
  hero: {
    type: "image",
    src: "shuttlers-after",
    title: "Updated arrival estimate",
  },
  walls: [
    {
      part: "Problem",
      heading: "Can I trust the arrival time?",
      body: [
        "Riders can’t trust the arrival time, can’t tell when tracking has stopped working, and have no way to recover if they miss the bus.",
        "I found the problems in App Store and Google Play reviews, then checked them against the tracking screen riders see while waiting.",
      ],
      exhibit: photo("Rider reviews", "reviews"),
    },
    {
      part: "Constraints",
      heading: "Tracking with an unreliable signal",
      body: [
        "Network data in Nigeria is too unreliable to trust an exact arrival time.",
        "This was unsolicited, so I had no trip data and no usage data.",
      ],
      exhibit: photo("Original estimate", "shuttlers-before"),
    },
    {
      part: "Decisions",
      heading: "Give riders a range",
      body: [
        "The single “8 min” becomes a 7 to 9 min range, with a rebook option if the bus is late or missed.",
        "A range is right more often, so riders can plan around it.",
      ],
      exhibit: compare("Arrival estimates", "shuttlers"),
    },
    {
      part: "Decisions",
      heading: "Show when tracking stops",
      body: [
        "A dashed route and a tag tell riders when the signal is lost.",
        "The estimate uses the last known speed and the distance left.",
      ],
      exhibit: compare("Active tracking and signal lost", "signal"),
    },
    {
      part: "Trade-offs",
      heading: "How wide should the range be?",
      body: [
        "The range might be too narrow. The real gap between predicted and actual arrival could be much wider, and I’d need trip data to set it.",
        "Traffic, police stops and other delays can make the speed-based estimate wrong.",
      ],
      exhibit: photo("Signal lost", "signal-after"),
    },
    {
      part: "Outcome",
      heading: "No usage data yet",
      body: [
        "Not tested. This was unsolicited, so there is no usage data yet.",
        "I would test with office workers across good and weak signals, with the bus on time and late.",
      ],
      exhibit: photo("Active tracking", "signal-before"),
    },
    todo("Reflection"),
  ],
};
