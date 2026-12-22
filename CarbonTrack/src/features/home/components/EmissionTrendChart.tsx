"use client";

import { AreaChart, Area, XAxis, ResponsiveContainer, ReferenceLine, Tooltip } from "recharts";
import Select, { type SelectOption } from "@/components/ui/Select";
import SectionTitle from "@/components/ui/SectionTitle";
import { LineTooltip } from "./ChartTooltip";
import { useT } from "@/i18n/I18nProvider";

export default function EmissionTrendChart({
  data,
  monthLabel,
  month,
  monthOptions,
  onMonthChange,
  dailyGoalKg,
}: {
  data: { name: string; value: number }[];
  monthLabel: string;
  month: string;
  monthOptions: SelectOption[];
  onMonthChange: (m: string) => void;
  dailyGoalKg: number;
}) {
  const t = useT();
  return (
    <div className="bg-surface rounded-2xl p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
        <SectionTitle className="flex-1 min-w-[12rem]" subtitle={t("home.trendSubtitle", { month: monthLabel })}>
          {t("home.trendTitle")}
        </SectionTitle>
        <div className="w-full sm:w-48 shrink-0">
          <Select value={month} onChange={onMonthChange} options={monthOptions} />
        </div>
      </div>
      <div style={{ width: "100%", height: 200 }}>
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-muted text-[0.9rem]">{t("home.noData")}</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#999" }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
                minTickGap={12}
              />
              <ReferenceLine y={Math.round(dailyGoalKg * 10) / 10} stroke="#a0aec0" strokeDasharray="3 3" />
              <Tooltip content={<LineTooltip />} />
              <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
