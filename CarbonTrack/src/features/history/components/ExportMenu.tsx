"use client";

import { useEffect, useRef, useState } from "react";
import { FaChevronDown, FaFileArrowDown, FaFileCsv, FaFilePdf } from "react-icons/fa6";
import Button from "@/components/ui/Button";
import { useT } from "@/i18n/I18nProvider";

export default function ExportMenu({
  csvDisabled,
  reportMonthLabel,
  onCsv,
  onReport,
  reportBusy = false,
}: {
  csvDisabled: boolean;
  reportMonthLabel: string;
  onCsv: () => void;
  onReport: () => void;
  reportBusy?: boolean;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <div ref={ref} className="relative">
      <Button
        variant="outline"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("history.export")}
        className="h-11 w-11 md:w-auto !p-0 md:!px-3.5 gap-2 !text-sm"
      >
        <FaFileArrowDown size={15} className="text-brand-600" />
        <span className="hidden md:inline">{t("history.export")}</span>
        <FaChevronDown size={10} className="hidden md:inline text-muted" />
      </Button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 z-30 w-[260px] bg-surface rounded-xl shadow-card border border-line py-1.5"
        >
          <button
            type="button"
            role="menuitem"
            onClick={choose(onCsv)}
            disabled={csvDisabled}
            className="w-full text-left flex gap-3 px-4 py-2.5 hover:bg-subtle disabled:opacity-50 disabled:hover:bg-transparent"
          >
            <FaFileCsv size={18} className="text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <span className="block text-sm font-semibold text-ink">{t("history.exportCsv")}</span>
              <span className="block text-xs text-muted">{t("history.exportHint")}</span>
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={choose(onReport)}
            disabled={reportBusy}
            className="w-full text-left flex gap-3 px-4 py-2.5 hover:bg-subtle disabled:opacity-50 disabled:hover:bg-transparent"
          >
            <FaFilePdf size={18} className="text-rose-500 shrink-0 mt-0.5" />
            <span>
              <span className="block text-sm font-semibold text-ink">{t("history.exportReport")}</span>
              <span className="block text-xs text-muted">{t("history.exportReportHint", { month: reportMonthLabel })}</span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
