import type { Study } from "./museum";

export function yearOf(study: Study) {
  return study.facts?.Year ?? study.date.match(/\b\d{4}\b/)?.[0];
}

export function summaryOf(study: Study) {
  return study.kind ?? study.caption ?? study.note;
}
