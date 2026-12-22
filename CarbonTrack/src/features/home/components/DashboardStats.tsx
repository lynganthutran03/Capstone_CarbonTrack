"use client";

import Link from "next/link";
import { FaArrowDown, FaArrowUp, FaCloud, FaFire, FaFlag, FaStar, FaTriangleExclamation } from "react-icons/fa6";
import StatTile from "@/components/ui/StatTile";
import ProgressBar from "@/components/ui/ProgressBar";
import { round1 } from "@/utils/emission";
import { useT } from "@/i18n/I18nProvider";

function GoalTile({
  used,
  remaining,
  monthlyGoalKg,
  yearlyGoalKg,
}: {
  used: number;
  remaining: number;
  monthlyGoalKg: number;
  yearlyGoalKg: number;
}) {
  const t = useT();
  const over = remaining < 0;
  return (
    <Link
      href="/settings#tracking"
      title={t("home.changeGoal")}
      className={`rounded-2xl p-4 md:p-5 no-underline block transition-shadow hover:shadow-glow-brand ${
        over ? "bg-rose-50 shadow-card ring-1 ring-rose-200" : "bg-surface shadow-card"
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <span className={`text-[0.85rem] leading-snug ${over ? "text-rose-600 font-semibold" : "text-muted"}`}>
          {over ? t("home.overGoal") : t("home.remainingGoal")}
        </span>
        <span
          className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center ${
            over ? "text-rose-600 bg-rose-100" : "text-amber-500 bg-amber-50"
          }`}
        >
          {over ? <FaTriangleExclamation size={16} /> : <FaFlag size={16} />}
        </span>
      </div>
      <div className={`text-2xl font-extrabold ${over ? "text-rose-600" : "text-ink"}`}>
        {over ? "+" : ""}
        {Math.abs(remaining).toFixed(1)}
        <span className="text-sm font-semibold text-muted"> kg</span>
      </div>
      <ProgressBar value={used} max={monthlyGoalKg} done={over} className="h-1.5 my-2" />
      <div className="text-muted text-xs">
        {t("home.goalLine", { month: round1(monthlyGoalKg), year: yearlyGoalKg.toLocaleString() })}
      </div>
    </Link>
  );
}

function ChangeVsLastMonth({ pct }: { pct: number | null }) {
  const t = useT();
  if (pct === null) return <span>{t("home.noLastMonthData")}</span>;
  if (pct === 0) return <span>{t("home.sameAsLastMonth")}</span>;
  return (
    <span className="inline-flex items-center gap-1">
      {pct < 0 ? <FaArrowDown size={10} aria-hidden /> : <FaArrowUp size={10} aria-hidden />}
      {t("home.vsLastMonth", { pct: Math.abs(pct) })}
    </span>
  );
}

export default function DashboardStats({
  totalThisMonth,
  highestLabel,
  remainingGoal,
  monthlyGoalKg,
  yearlyGoalKg,
  points,
  changePct,
}: {
  totalThisMonth: number;
  highestLabel: string;
  remainingGoal: number;
  monthlyGoalKg: number;
  yearlyGoalKg: number;
  points: number;
  changePct: number | null;
}) {
  const t = useT();
  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-6">
      <StatTile variant="brand" label={t("home.totalThisMonth")} value={totalThisMonth.toFixed(1)} unit="kg CO₂e" icon={<FaCloud size={16} />}
        footer={<ChangeVsLastMonth pct={changePct} />}
      />
      <StatTile
        label={t("home.highestActivity")}
        value={highestLabel}
        icon={<FaFire size={16} />}
        iconCls="text-rose-500 bg-rose-50"
      />
      <GoalTile
        used={totalThisMonth}
        remaining={remainingGoal}
        monthlyGoalKg={monthlyGoalKg}
        yearlyGoalKg={yearlyGoalKg}
      />
      <StatTile variant="ocean" label={t("home.score")} value={points.toLocaleString()} unit={t("common.points")} icon={<FaStar size={16} />} />
    </section>
  );
}
