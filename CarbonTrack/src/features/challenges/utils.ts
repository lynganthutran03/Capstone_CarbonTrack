import type { TFunc } from "@/i18n/types";
import type { MatchType } from "./types";
import type { ChallengeView } from "./types";

type TDyn = (key: string, fallback: string) => string;

export const isCompleted = (c: ChallengeView) => c.status === "COMPLETED";

export const progressPercent = (c: ChallengeView) =>
  c.target > 0 ? Math.min(100, Math.round((c.progress / c.target) * 100)) : 0;

export const matchLabel = (c: { matchType: MatchType; matchValue: string }, tDyn: TDyn) =>
  tDyn(`${c.matchType === "CATEGORY" ? "category" : "sub"}.${c.matchValue}`, c.matchValue);

const UNIT_LABELS: Record<string, string> = { m3: "m³" };

export const unitLabel = (unit: string, t: TFunc) =>
  unit === "item" ? t("challenges.unitItem") : UNIT_LABELS[unit] ?? unit;

export const whatCounts = (c: ChallengeView, t: TFunc, tDyn: TDyn) => {
  const value = matchLabel(c, tDyn);
  if (c.matchType === "CATEGORY") return t("challenges.countsCategory", { value });
  if (c.minAmount == null || !c.minUnit) return t("challenges.countsSub", { value });
  return t("challenges.countsSubMin", { value, min: c.minAmount, unit: unitLabel(c.minUnit, t) });
};
