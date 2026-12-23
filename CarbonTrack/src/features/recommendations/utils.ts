import type { Recommendation } from "./types";

type TDyn = (key: string, fallback: string) => string;

export const recTitle = (r: Recommendation, tDyn: TDyn) => tDyn(`recommendations.rules.${r.id}.title`, r.title);

export const recDescription = (r: Recommendation, tDyn: TDyn) =>
  tDyn(`recommendations.rules.${r.id}.description`, r.description);
