import type { Activity, Category } from "@/features/activities/types";
import { CATEGORIES } from "@/constants/categories";
import { dayOf, daysInMonth, isInMonth, monthKeyOf, previousMonthKey } from "@/utils/date";
import { round1, sumCo2 } from "@/utils/emission";

export interface CategoryComparison {
  category: Category;
  current: number;
  previous: number;
  changePct: number | null;
}

export interface MonthComparison {
  uptoDay: number;
  current: number;
  previousSamePeriod: number;
  previousFullMonth: number;
  changePct: number | null;
  categories: CategoryComparison[];
}

export const changePct = (current: number, previous: number): number | null =>
  previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;

export function compareWithLastMonth(activities: Activity[], today: Date = new Date()): MonthComparison {
  const thisKey = monthKeyOf(today);
  const lastKey = previousMonthKey(thisKey);
  const uptoDay = Math.min(today.getDate(), daysInMonth(lastKey));

  const current = activities.filter((a) => isInMonth(a.date, thisKey) && dayOf(a.date) <= today.getDate());
  const lastMonth = activities.filter((a) => isInMonth(a.date, lastKey));
  const lastSamePeriod = lastMonth.filter((a) => dayOf(a.date) <= uptoDay);

  const categories = CATEGORIES.map((category) => {
    const cur = round1(sumCo2(current.filter((a) => a.category === category)));
    const prev = round1(sumCo2(lastSamePeriod.filter((a) => a.category === category)));
    return { category, current: cur, previous: prev, changePct: changePct(cur, prev) };
  }).filter((c) => c.current > 0 || c.previous > 0);

  const currentTotal = round1(sumCo2(current));
  const previousTotal = round1(sumCo2(lastSamePeriod));
  return {
    uptoDay,
    current: currentTotal,
    previousSamePeriod: previousTotal,
    previousFullMonth: round1(sumCo2(lastMonth)),
    changePct: changePct(currentTotal, previousTotal),
    categories,
  };
}
