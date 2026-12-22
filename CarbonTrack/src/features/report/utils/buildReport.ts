import type { Activity, Category } from "@/features/activities/types";
import { CATEGORIES } from "@/constants/categories";
import { compareWithLastMonth, type MonthComparison } from "@/features/home/utils/monthComparison";
import { dayOf, daysInMonth, isInMonth, monthKeyOf } from "@/utils/date";
import { percent, round1, sumCo2, sumCo2By } from "@/utils/emission";

export interface MonthlyReport {
  monthKey: string;
  isCurrentMonth: boolean;
  activities: Activity[];
  total: number;
  monthlyGoalKg: number;
  goalUsedPct: number;
  highCount: number;
  daysLogged: number;
  categories: { category: Category; co2: number; pct: number }[];
  topActivities: { activity: string; category: Category; co2: number; count: number }[];
  daily: { day: number; co2: number }[];
  comparison: MonthComparison;
}

export function referenceDay(monthKey: string, now: Date = new Date()): Date {
  if (monthKey === monthKeyOf(now)) return now;
  const [m, y] = monthKey.split("/").map(Number);
  return new Date(y, m, 0);
}

export function buildReport(all: Activity[], monthKey: string, monthlyGoalKg: number, now: Date = new Date()): MonthlyReport {
  const activities = all
    .filter((a) => isInMonth(a.date, monthKey))
    .sort((a, b) => dayOf(a.date) - dayOf(b.date));
  const total = round1(sumCo2(activities));

  const byCategory = sumCo2By(activities, (a) => a.category);
  const categories = CATEGORIES.filter((c) => byCategory[c])
    .map((category) => ({ category, co2: round1(byCategory[category]), pct: percent(byCategory[category], total) }))
    .sort((a, b) => b.co2 - a.co2);

  const bySub = new Map<string, { activity: string; category: Category; co2: number; count: number }>();
  for (const a of activities) {
    const cur = bySub.get(a.activity) ?? { activity: a.activity, category: a.category, co2: 0, count: 0 };
    cur.co2 += a.co2;
    cur.count += 1;
    bySub.set(a.activity, cur);
  }
  const topActivities = [...bySub.values()]
    .map((x) => ({ ...x, co2: round1(x.co2) }))
    .sort((a, b) => b.co2 - a.co2)
    .slice(0, 5);

  const byDay = sumCo2By(activities, (a) => String(dayOf(a.date)));
  const daily = Array.from({ length: daysInMonth(monthKey) }, (_, i) => ({
    day: i + 1,
    co2: round1(byDay[String(i + 1)] ?? 0),
  }));

  return {
    monthKey,
    isCurrentMonth: monthKey === monthKeyOf(now),
    activities,
    total,
    monthlyGoalKg: round1(monthlyGoalKg),
    goalUsedPct: percent(total, monthlyGoalKg),
    highCount: activities.filter((a) => a.status === "High").length,
    daysLogged: daily.filter((d) => d.co2 > 0).length,
    categories,
    topActivities,
    daily,
    comparison: compareWithLastMonth(all, referenceDay(monthKey, now)),
  };
}
