"use client";

import { useMemo } from "react";
import type { Activity } from "@/features/activities/types";
import { categoryColor } from "@/constants/categories";
import { daysInMonth, isInMonth, monthKeyOf, monthLabel, uniqueMonthKeys } from "@/utils/date";
import { percent, round1, sumCo2, sumCo2By } from "@/utils/emission";
import { useI18n } from "@/i18n/I18nProvider";
import { compareWithLastMonth } from "../utils/monthComparison";

export interface PieSlice {
  name: string;
  value: number;
  co2: number;
  color: string;
}

export function useDashboardStats(activities: Activity[], chartMonth: string, monthlyGoalKg: number) {
  const { tDyn, locale } = useI18n();
  return useMemo(() => {
    const currentMonth = monthKeyOf();

    const monthly = activities.filter((a) => isInMonth(a.date, currentMonth));
    const totalThisMonth = sumCo2(monthly);
    const highest = Object.entries(sumCo2By(monthly, (a) => a.category)).sort((a, b) => b[1] - a[1])[0];
    const highestLabel = highest ? `${tDyn(`category.${highest[0]}`, highest[0])} (${percent(highest[1], totalThisMonth)}%)` : "—";
    const remainingGoal = monthlyGoalKg - totalThisMonth;

    const monthOptions = uniqueMonthKeys(
      activities.map((a) => a.date),
      [currentMonth]
    ).map((m) => ({ label: monthLabel(m, locale), value: m }));

    const selected = activities.filter((a) => isInMonth(a.date, chartMonth));
    const totalSelected = sumCo2(selected);
    const pieData: PieSlice[] = Object.entries(sumCo2By(selected, (a) => a.category)).map(([name, co2]) => ({
      name,
      value: percent(co2, totalSelected),
      co2: round1(co2),
      color: categoryColor(name),
    }));

    const byDay = sumCo2By(selected, (a) => a.date.slice(0, 2));
    const lastDay = chartMonth === currentMonth ? new Date().getDate() : daysInMonth(chartMonth);
    const lineData = Array.from({ length: lastDay }, (_, i) => {
      const key = String(i + 1).padStart(2, "0");
      return { name: String(i + 1), value: round1(byDay[key] ?? 0) };
    });

    return {
      totalThisMonth,
      highestLabel,
      remainingGoal,
      monthOptions,
      pieData,
      lineData,
      chartMonthLabel: monthLabel(chartMonth, locale),
      recent: activities.slice(0, 3),
      comparison: compareWithLastMonth(activities),
    };
  }, [activities, chartMonth, monthlyGoalKg, tDyn, locale]);
}
