"use client";

import { FaPen, FaTrashCan } from "react-icons/fa6";
import type { Activity } from "../types";
import ActivityName from "./ActivityName";
import CategoryBadge from "./CategoryBadge";
import StatusBadge from "./StatusBadge";
import { useT } from "@/i18n/I18nProvider";

export default function ActivityCardList({
  rows,
  loading = false,
  emptyText,
  onEdit,
  onDelete,
}: {
  rows: Activity[];
  loading?: boolean;
  emptyText: string;
  onEdit?: (a: Activity) => void;
  onDelete?: (a: Activity) => void;
}) {
  const t = useT();
  if (loading) return <p className="m-0 py-8 text-center text-muted">{t("common.loading")}</p>;
  if (rows.length === 0) return <p className="m-0 py-8 text-center text-muted">{emptyText}</p>;

  return (
    <ul className="m-0 p-0 list-none flex flex-col">
      {rows.map((a) => (
        <li key={a.id} className="py-3 border-b border-line last:border-b-0">
          <div className="flex items-center justify-between gap-3">
            <span className="text-ink font-semibold min-w-0">
              <ActivityName activity={a} extra={<span className="text-muted font-normal text-[0.85rem]">· {a.detail}</span>} />
            </span>
            <span className="text-ink font-bold whitespace-nowrap">{a.co2} kg</span>
          </div>
          <div className="flex items-center gap-2 mt-2 pl-[42px] flex-wrap">
            <CategoryBadge category={a.category} />
            <StatusBadge status={a.status} />
            <span className="ml-auto text-muted text-[0.8rem]">{a.date}</span>
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(a)}
                aria-label={t("history.editActivity")}
                title={t("history.editActivity")}
                className="w-8 h-8 -my-1 rounded-lg flex items-center justify-center text-muted hover:text-brand-600 hover:bg-subtle"
              >
                <FaPen size={13} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(a)}
                aria-label={t("history.deleteActivity")}
                title={t("history.deleteActivity")}
                className="w-8 h-8 -my-1 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50"
              >
                <FaTrashCan size={14} />
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
