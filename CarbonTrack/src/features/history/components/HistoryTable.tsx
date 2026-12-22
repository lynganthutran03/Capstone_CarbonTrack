"use client";

import { FaPen, FaTrashCan } from "react-icons/fa6";
import { Table, Th, Td, Tr, TableMessage } from "@/components/ui/Table";
import ActivityName from "@/features/activities/components/ActivityName";
import StatusBadge from "@/features/activities/components/StatusBadge";
import CategoryBadge from "@/features/activities/components/CategoryBadge";
import type { Activity } from "@/features/activities/types";
import ActivityCardList from "@/features/activities/components/ActivityCardList";
import { useT } from "@/i18n/I18nProvider";

export default function HistoryTable({
  rows,
  loading,
  emptyText,
  onEdit,
  onDelete,
}: {
  rows: Activity[];
  loading: boolean;
  emptyText: string;
  onEdit: (a: Activity) => void;
  onDelete: (a: Activity) => void;
}) {
  const t = useT();
  return (
    <>
    <div className="md:hidden">
      <ActivityCardList rows={rows} loading={loading} emptyText={emptyText} onEdit={onEdit} onDelete={onDelete} />
    </div>
    <div className="hidden md:block">
    <Table fixed minWidth={760}>
      <thead>
        <tr>
          <Th className="w-[13%]">{t("table.date")}</Th>
          <Th className="w-[22%]">{t("table.activity")}</Th>
          <Th className="w-[16%]">{t("table.category")}</Th>
          <Th>{t("history.detail")}</Th>
          <Th className="w-[12%]">{t("table.co2")}</Th>
          <Th className="w-[12%]">{t("table.status")}</Th>
          <Th className="w-[96px] !text-right">{t("history.actions")}</Th>
        </tr>
      </thead>
      <tbody>
        {loading ? (
          <TableMessage colSpan={7}>{t("common.loading")}</TableMessage>
        ) : rows.length === 0 ? (
          <TableMessage colSpan={7}>{emptyText}</TableMessage>
        ) : (
          rows.map((a) => (
            <Tr key={a.id}>
              <Td className="text-muted">{a.date}</Td>
              <Td className="text-ink font-medium break-words">
                <ActivityName activity={a} />
              </Td>
              <Td>
                <CategoryBadge category={a.category} />
              </Td>
              <Td className="text-muted break-words">{a.detail}</Td>
              <Td className="text-ink font-semibold whitespace-nowrap">{a.co2} kg</Td>
              <Td>
                <StatusBadge status={a.status} />
              </Td>
              <Td className="text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => onEdit(a)}
                  aria-label={t("history.editActivity")}
                  title={t("history.editActivity")}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-muted hover:text-brand-600 hover:bg-subtle"
                >
                  <FaPen size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(a)}
                  aria-label={t("history.deleteActivity")}
                  title={t("history.deleteActivity")}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50"
                >
                  <FaTrashCan size={15} />
                </button>
              </Td>
            </Tr>
          ))
        )}
      </tbody>
    </Table>
    </div>
    </>
  );
}
