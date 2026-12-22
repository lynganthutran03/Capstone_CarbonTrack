"use client";

import { useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import { useToast } from "@/components/ui/Toast";
import { PAGE_SIZE } from "@/constants/app";
import { usePagination } from "@/hooks/usePagination";
import { useActivities } from "@/features/activities/hooks/useActivities";
import { useDeleteActivity } from "@/features/activities/hooks/useDeleteActivity";
import { useHistoryFilters } from "@/features/history/hooks/useHistoryFilters";
import { exportHistoryCsv } from "@/features/history/utils/exportHistory";
import HistoryStats from "@/features/history/components/HistoryStats";
import HistoryFilterBar from "@/features/history/components/HistoryFilterBar";
import HistoryTable from "@/features/history/components/HistoryTable";
import ExportMenu from "@/features/history/components/ExportMenu";
import ReportPdfExporter from "@/features/report/components/ReportPdfExporter";
import { ALL } from "@/features/history/hooks/useHistoryFilters";
import { monthKeyOf, monthLabel } from "@/utils/date";
import LogActivityModal from "@/features/home/components/LogActivityModal";
import type { Activity } from "@/features/activities/types";
import { useI18n } from "@/i18n/I18nProvider";

export default function HistoryPage() {
  const { t, tDyn, locale } = useI18n();
  const toast = useToast();
  const { activities, loading } = useActivities();
  const handleDelete = useDeleteActivity();
  const [editing, setEditing] = useState<Activity | null>(null);
  const { filters, set, filtered, monthOptions, stats } = useHistoryFilters(activities);
  const pager = usePagination(filtered, PAGE_SIZE.history, filters);

  const handleExport = () => {
    exportHistoryCsv(filtered, t, tDyn);
    toast.success(t("history.exported", { n: filtered.length }));
  };

  const reportMonth = filters.month !== ALL ? filters.month : monthKeyOf();
  const [exportingMonth, setExportingMonth] = useState<string | null>(null);
  const startReport = () => {
    if (exportingMonth) return;
    setExportingMonth(reportMonth);
    toast.info(t("history.reportGenerating"));
  };
  const finishReport = (error: string | null) => {
    setExportingMonth(null);
    if (error === null) toast.success(t("history.reportDownloaded"));
    else toast.error(error || t("history.reportFailed"));
  };

  return (
    <div>
      <PageHeader
        title={t("history.title")}
        subtitle={t("history.subtitle")}
      />

      <HistoryStats {...stats} />

      <div className="bg-surface rounded-2xl shadow-card p-6">
        <HistoryFilterBar
          filters={filters}
          onChange={set}
          monthOptions={monthOptions}
          actions={
            <ExportMenu
              csvDisabled={filtered.length === 0}
              reportMonthLabel={monthLabel(reportMonth, locale)}
              onCsv={handleExport}
              onReport={startReport}
              reportBusy={exportingMonth !== null}
            />
          }
        />
        <HistoryTable
          rows={pager.pageItems}
          loading={loading}
          onEdit={setEditing}
          onDelete={handleDelete}
          emptyText={
            activities.length === 0
              ? t("history.emptyAll")
              : t("history.emptyFiltered")
          }
        />
        <Pagination {...pager} />
      </div>

      {exportingMonth && <ReportPdfExporter monthKey={exportingMonth} onDone={finishReport} />}

      <LogActivityModal isOpen={!!editing} activity={editing} onClose={() => setEditing(null)} />
    </div>
  );
}
