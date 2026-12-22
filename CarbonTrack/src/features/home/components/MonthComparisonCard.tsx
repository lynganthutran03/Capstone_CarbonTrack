"use client";

import { FaArrowDown, FaArrowUp } from "react-icons/fa6";
import SectionTitle from "@/components/ui/SectionTitle";
import CategoryIcon from "@/features/activities/components/CategoryIcon";
import { categoryColor } from "@/constants/categories";
import { useI18n } from "@/i18n/I18nProvider";
import type { MonthComparison } from "../utils/monthComparison";

function ChangeBadge({ pct }: { pct: number | null }) {
  const { t } = useI18n();
  if (pct === null) {
    return <span className="text-muted text-xs font-semibold">{t("home.newThisMonth")}</span>;
  }
  const better = pct <= 0;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-bold ${better ? "text-emerald-600" : "text-rose-600"}`}
    >
      {pct < 0 ? <FaArrowDown size={10} aria-hidden /> : pct > 0 ? <FaArrowUp size={10} aria-hidden /> : null}
      {Math.abs(pct)}%
    </span>
  );
}

function Bar({ value, max, color, muted }: { value: number; max: number; color: string; muted?: boolean }) {
  const width = max > 0 ? Math.max(2, (value / max) * 100) : 0;
  return (
    <div className="h-2 rounded-full bg-subtle overflow-hidden">
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${value > 0 ? width : 0}%`, background: color, opacity: muted ? 0.35 : 1 }}
      />
    </div>
  );
}

export default function MonthComparisonCard({ data }: { data: MonthComparison }) {
  const { t, tDyn } = useI18n();
  const max = Math.max(1, ...data.categories.flatMap((c) => [c.current, c.previous]));

  return (
    <div className="bg-surface rounded-2xl p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <SectionTitle className="m-0" subtitle={t("home.compareSubtitle", { day: data.uptoDay })}>
          {t("home.compareTitle")}
        </SectionTitle>
        <div className="flex items-baseline gap-3 text-sm">
          <span className="text-ink font-bold">{data.current.toFixed(1)} kg</span>
          <span className="text-muted">
            {t("home.compareVs", { kg: data.previousSamePeriod.toFixed(1) })}
          </span>
          {data.previousSamePeriod > 0 && <ChangeBadge pct={data.changePct} />}
        </div>
      </div>

      {data.categories.length === 0 ? (
        <p className="m-0 py-6 text-center text-muted text-[0.9rem]">{t("home.compareEmpty")}</p>
      ) : (
        <ul className="m-0 p-0 list-none grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {data.categories.map((c) => {
            const color = categoryColor(c.category);
            return (
              <li key={c.category}>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="flex items-center gap-2 text-ink font-semibold text-sm">
                    <CategoryIcon value={c.category} size={14} color={color} />
                    {tDyn(`category.${c.category}`, c.category)}
                  </span>
                  <ChangeBadge pct={c.changePct} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="grid grid-cols-[4.75rem_1fr_3rem] items-center gap-2 text-xs">
                    <span className="text-muted">{t("home.thisMonthShort")}</span>
                    <Bar value={c.current} max={max} color={color} />
                    <span className="text-ink font-semibold text-right">{c.current.toFixed(1)}</span>
                  </div>
                  <div className="grid grid-cols-[4.75rem_1fr_3rem] items-center gap-2 text-xs">
                    <span className="text-muted">{t("home.lastMonthShort")}</span>
                    <Bar value={c.previous} max={max} color={color} muted />
                    <span className="text-muted text-right">{c.previous.toFixed(1)}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="m-0 mt-5 text-muted text-xs">
        {t("home.compareFullMonth", { kg: data.previousFullMonth.toFixed(1) })}
      </p>
    </div>
  );
}
