"use client";

import type { Ref } from "react";
import Image from "next/image";
import { categoryColor } from "@/constants/categories";
import type { Recommendation } from "@/features/recommendations/types";
import { recDescription, recTitle } from "@/features/recommendations/utils";
import { formatLongDate, monthLabel } from "@/utils/date";
import { useI18n } from "@/i18n/I18nProvider";
import type { MonthlyReport } from "../utils/buildReport";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="ct-report-box h-full">
      <div className="text-muted text-xs">{label}</div>
      <div className="text-ink text-xl font-extrabold mt-1">{value}</div>
      {sub && <div className="text-muted text-xs mt-0.5">{sub}</div>}
    </div>
  );
}

function Section({ title, flow, children }: { title: string; flow?: boolean; children: React.ReactNode }) {
  return (
    <section className={`ct-report-section ${flow ? "ct-report-flow" : ""}`} data-pdf-block={flow ? undefined : ""}>
      <h2 className="text-ink text-base font-bold m-0 mb-3" data-pdf-block={flow ? "" : undefined}>{title}</h2>
      {children}
    </section>
  );
}

export default function MonthlyReportView({
  report,
  userName,
  recommendations,
  articleRef,
}: {
  report: MonthlyReport;
  userName: string;
  recommendations: Recommendation[];
  articleRef?: Ref<HTMLElement>;
}) {
  const { t, tDyn, locale } = useI18n();
  const month = monthLabel(report.monthKey, locale);
  const cmp = report.comparison;
  const maxDaily = Math.max(1, ...report.daily.map((d) => d.co2), report.monthlyGoalKg / 30);
  const dailyGoalPct = Math.min(100, (report.monthlyGoalKg / 30 / maxDaily) * 100);
  const changeText =
    cmp.changePct === null
      ? t("report.noComparison")
      : cmp.changePct === 0
        ? t("home.sameAsLastMonth")
        : t(cmp.changePct < 0 ? "report.lower" : "report.higher", { pct: Math.abs(cmp.changePct) });

  return (
    <div className="ct-report">
      <article ref={articleRef} className="ct-report-page px-8 py-8">
        <header data-pdf-block className="flex items-start justify-between gap-6 pb-5 mb-6 border-b-2 border-brand-500">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Image src="/assets/logo.png" alt="" width={24} height={24} priority />
              <span className="font-extrabold text-brand-600">CarbonTrack</span>
            </div>
            <h1 className="text-ink text-2xl font-extrabold m-0">{t("report.title")}</h1>
            <p className="text-muted m-0 mt-1 capitalize">{month}</p>
          </div>
          <div className="text-right text-sm">
            <div className="text-ink font-semibold">{userName}</div>
            <div className="text-muted text-xs mt-1">{t("report.generated", { date: formatLongDate(new Date(), locale) })}</div>
          </div>
        </header>

        <div data-pdf-block className="grid grid-cols-4 gap-3 mb-6">
          <Stat label={t("report.total")} value={`${report.total.toFixed(1)} kg`} sub="CO₂e" />
          <Stat
            label={report.isCurrentMonth ? t("report.vsSamePeriod") : t("report.vsLastMonth")}
            value={cmp.changePct === null ? "—" : `${cmp.changePct > 0 ? "+" : ""}${cmp.changePct}%`}
            sub={changeText}
          />
          <Stat
            label={t("report.goal")}
            value={`${report.goalUsedPct}%`}
            sub={t("report.goalOf", { kg: report.monthlyGoalKg })}
          />
          <Stat
            label={t("report.activities")}
            value={String(report.activities.length)}
            sub={t("report.daysLogged", { n: report.daysLogged })}
          />
        </div>

        {report.activities.length === 0 ? (
          <p className="text-muted text-center py-12">{t("report.empty")}</p>
        ) : (
          <>
            <Section title={t("report.dailyTitle")}>
              <div className="relative h-36 flex items-end gap-[2px] border-b border-line-strong">
                <div
                  className="absolute inset-x-0 border-t border-dashed border-rose-400"
                  style={{ bottom: `${dailyGoalPct}%` }}
                  aria-hidden
                />
                {report.daily.map((d) => (
                  <div
                    key={d.day}
                    className="flex-1 rounded-t-sm bg-brand-500"
                    style={{ height: `${(d.co2 / maxDaily) * 100}%`, minHeight: d.co2 > 0 ? 2 : 0 }}
                    title={`${d.day}: ${d.co2} kg`}
                  />
                ))}
              </div>
              <div className="flex justify-between text-muted text-[0.65rem] mt-1">
                <span>1</span>
                <span>{Math.ceil(report.daily.length / 2)}</span>
                <span>{report.daily.length}</span>
              </div>
              <p className="text-muted text-xs m-0 mt-2">
                {t("report.dailyGoalLine", { kg: (report.monthlyGoalKg / 30).toFixed(1) })}
              </p>
            </Section>

            <div className="grid grid-cols-2 gap-6">
              <Section title={t("report.byCategory")}>
                <ul className="m-0 p-0 list-none flex flex-col gap-2.5">
                  {report.categories.map((c) => (
                    <li key={c.category}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-ink font-semibold">{tDyn(`category.${c.category}`, c.category)}</span>
                        <span className="text-muted">
                          {c.co2.toFixed(1)} kg · {c.pct}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-soft overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${c.pct}%`, background: categoryColor(c.category) }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </Section>

              <Section title={t("report.topActivities")}>
                <ol className="m-0 pl-5 flex flex-col gap-1.5 text-sm">
                  {report.topActivities.map((a) => (
                    <li key={a.activity} className="text-ink">
                      <span className="font-semibold">{tDyn(`sub.${a.activity}`, a.activity)}</span>
                      <span className="text-muted">
                        {" "}
                        · {a.co2.toFixed(1)} kg · {t("report.times", { n: a.count })}
                      </span>
                    </li>
                  ))}
                </ol>
              </Section>
            </div>

            {recommendations.length > 0 && (
              <Section title={t("report.recommendations")}>
                <ul className="m-0 p-0 list-none flex flex-col gap-2">
                  {recommendations.slice(0, 3).map((r) => (
                    <li key={r.id} className="ct-report-box flex justify-between gap-4">
                      <div>
                        <div className="text-ink font-semibold text-sm">{recTitle(r, tDyn)}</div>
                        <div className="text-muted text-xs mt-0.5">{recDescription(r, tDyn)}</div>
                      </div>
                      <div className="text-brand-600 font-bold text-sm whitespace-nowrap">
                        −{r.estimatedSavingKg.toFixed(1)} kg
                      </div>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            <Section flow title={t("report.allActivities", { n: report.activities.length })}>
              <table className="w-full border-collapse text-xs">
                <thead data-pdf-block>
                  <tr className="text-left text-muted">
                    <th className="py-1.5 pr-2 border-b border-line-strong font-semibold">{t("table.date")}</th>
                    <th className="py-1.5 pr-2 border-b border-line-strong font-semibold">{t("table.activity")}</th>
                    <th className="py-1.5 pr-2 border-b border-line-strong font-semibold">{t("table.category")}</th>
                    <th className="py-1.5 pr-2 border-b border-line-strong font-semibold">{t("history.detail")}</th>
                    <th className="py-1.5 pr-2 border-b border-line-strong font-semibold text-right">{t("table.co2")}</th>
                    <th className="py-1.5 border-b border-line-strong font-semibold">{t("table.status")}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.activities.map((a) => (
                    <tr key={a.id} className="ct-report-row" data-pdf-block>
                      <td className="py-1.5 pr-2 border-b border-line text-muted">{a.date}</td>
                      <td className="py-1.5 pr-2 border-b border-line text-ink">{tDyn(`sub.${a.activity}`, a.activity)}</td>
                      <td className="py-1.5 pr-2 border-b border-line text-ink">{tDyn(`category.${a.category}`, a.category)}</td>
                      <td className="py-1.5 pr-2 border-b border-line text-muted">{a.detail}</td>
                      <td className="py-1.5 pr-2 border-b border-line text-ink font-semibold text-right">{a.co2}</td>
                      <td className={`py-1.5 border-b border-line ${a.status === "High" ? "text-rose-600" : "text-emerald-600"}`}>
                        {tDyn(`status.${a.status}`, a.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Section>
          </>
        )}

        <footer data-pdf-block className="mt-8 pt-4 border-t border-line text-muted text-[0.7rem] flex justify-between">
          <span>{t("report.footer")}</span>
          <span>carbontrack</span>
        </footer>
      </article>
    </div>
  );
}
