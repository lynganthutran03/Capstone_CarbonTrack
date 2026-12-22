"use client";

import { useState } from "react";
import { FaFileArrowDown } from "react-icons/fa6";
import Button from "@/components/ui/Button";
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
import LogActivityModal from "@/features/home/components/LogActivityModal";
import type { Activity } from "@/features/activities/types";
import { useI18n } from "@/i18n/I18nProvider";

export default function HistoryPage() {
  const { t, tDyn } = useI18n();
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
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={filtered.length === 0}
              title={t("history.exportHint")}
              aria-label={t("history.exportCsv")}
              className="h-11 w-11 md:w-auto !p-0 md:!px-3.5 gap-2 !text-sm"
            >
              <FaFileArrowDown size={15} className="text-brand-600" />
              <span className="hidden md:inline">{t("history.exportCsv")}</span>
            </Button>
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

      <LogActivityModal isOpen={!!editing} activity={editing} onClose={() => setEditing(null)} />
    </div>
  );
}
