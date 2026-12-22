import type { TFunc } from "@/i18n/types";

export function monthKeyOf(d: Date = new Date()): string {
  return `${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

export const monthKeyFromDate = (ddMMyyyy: string) => ddMMyyyy.slice(3);

export const isInMonth = (ddMMyyyy: string, monthKey: string) => ddMMyyyy.endsWith(`/${monthKey}`);

export function compareMonthKeysDesc(a: string, b: string): number {
  const [ma, ya] = a.split("/").map(Number);
  const [mb, yb] = b.split("/").map(Number);
  return yb - ya || mb - ma;
}

export function uniqueMonthKeys(dates: string[], include: string[] = []): string[] {
  return Array.from(new Set([...include, ...dates.map(monthKeyFromDate)])).sort(compareMonthKeysDesc);
}

export function monthLabel(monthKey: string, locale = "en-US"): string {
  const [m, y] = monthKey.split("/").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString(locale, { month: "long", year: "numeric" });
}

export function daysInMonth(monthKey: string): number {
  const [m, y] = monthKey.split("/").map(Number);
  return new Date(y, m, 0).getDate();
}

export function formatLongDate(d: Date = new Date(), locale = "en-US"): string {
  const weekday = d.toLocaleDateString(locale, { weekday: "long" });
  const month = d.toLocaleDateString(locale, { month: "long" });
  const wd = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${wd}, ${d.getDate()} ${month}, ${d.getFullYear()}`;
}

export type TimeOfDay = "morning" | "noon" | "afternoon" | "evening" | "night";

export function getTimeOfDay(d: Date = new Date()): TimeOfDay {
  const h = d.getHours();
  if (h >= 5 && h < 11) return "morning";
  if (h >= 11 && h < 14) return "noon";
  if (h >= 14 && h < 18) return "afternoon";
  if (h >= 18 && h < 22) return "evening";
  return "night";
}

export function timeAgo(iso: string, t: TFunc, locale = "en-US"): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return t("time.justNow");
  if (s < 3600) return t("time.minutesAgo", { n: Math.floor(s / 60) });
  if (s < 86400) return t("time.hoursAgo", { n: Math.floor(s / 3600) });
  if (s < 604800) return t("time.daysAgo", { n: Math.floor(s / 86400) });
  return new Date(iso).toLocaleDateString(locale === "en-US" ? "en-GB" : locale);
}

export const isoDate = (d: Date = new Date()) => d.toISOString().slice(0, 10);

export function formatDate(iso: string | null | undefined, locale = "en-US"): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(locale === "en-US" ? "en-GB" : locale, { day: "numeric", month: "short", year: "numeric" });
}

export function localIsoDate(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function ddmmyyyyToIso(ddMMyyyy: string): string {
  const [d, m, y] = ddMMyyyy.split("/");
  return `${y}-${m}-${d}`;
}

export function addDays(d: Date, days: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function previousMonthKey(monthKey: string): string {
  const [m, y] = monthKey.split("/").map(Number);
  return monthKeyOf(new Date(y, m - 2, 1));
}

export const dayOf = (ddMMyyyy: string) => Number(ddMMyyyy.slice(0, 2));
