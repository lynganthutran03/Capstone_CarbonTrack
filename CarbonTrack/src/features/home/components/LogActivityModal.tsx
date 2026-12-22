"use client";

import { useEffect } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import Alert from "@/components/ui/Alert";
import { useToast } from "@/components/ui/Toast";
import { CATEGORIES, CATEGORY_CONFIG, CATEGORY_TAB_STYLE } from "@/constants/categories";
import { MAX_BACKDATE_DAYS, useLogActivityForm } from "../hooks/useLogActivityForm";
import CategoryIcon from "@/features/activities/components/CategoryIcon";
import { useI18n } from "@/i18n/I18nProvider";
import type { Activity } from "@/features/activities/types";

interface LogActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
  activity?: Activity | null;
}

export default function LogActivityModal({ isOpen, onClose, onSaved, activity }: LogActivityModalProps) {
  const { t, tDyn } = useI18n();
  const toast = useToast();
  const f = useLogActivityForm(onSaved);
  const config = CATEGORY_CONFIG[f.category];
  const { reset } = f;

  useEffect(() => {
    if (isOpen) reset(activity);
  }, [isOpen, activity, reset]);

  const handleSave = async () => {
    if (await f.save()) {
      toast.success(t(f.editing ? "logActivity.updated" : "logActivity.success"));
      onClose();
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      variant="header"
      title={t(f.editing ? "logActivity.editTitle" : "logActivity.title")}
      subtitle={t(f.editing ? "logActivity.editSubtitle" : "logActivity.subtitle")}
      maxWidth="max-w-[520px]"
      locked={f.saving}
    >
      <label className="block mb-2 text-sm font-semibold text-ink">{t("logActivity.category")}</label>
      <div className="grid grid-cols-4 gap-2 mb-5">
        {CATEGORIES.map((c) => {
          const active = f.category === c;
          const style = CATEGORY_TAB_STYLE[c];
          return (
            <button
              key={c}
              type="button"
              onClick={() => f.setCategory(c)}
              disabled={f.editing && !active}
              title={f.editing && !active ? t("logActivity.categoryLocked") : undefined}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-all ${
                active ? style.active : "border-line-strong text-muted hover:bg-subtle"
              } disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent`}
            >
              <span className={style.icon}>
                <CategoryIcon value={c} size={20} />
              </span>
              <span className="text-xs font-semibold">{t(`category.${c}`)}</span>
            </button>
          );
        })}
      </div>

      <label className="block mb-2 text-sm font-semibold text-ink">{t("logActivity.subCategory")}</label>
      <div className="mb-5">
        <Select
          value={f.subCategory}
          onChange={f.setSubCategory}
          options={config.subCategories.map((s) => ({ label: tDyn(`sub.${s.value}`, s.label), value: s.value }))}
        />
      </div>

      <label className="block mb-2 text-sm font-semibold text-ink">{tDyn(`amountLabelSub.${f.subCategory}`, t(`amountLabel.${f.category}`))}</label>
      <div className="mb-5 relative">
        <input
          type="number"
          value={f.amount}
          onChange={(e) => f.setAmount(e.target.value)}
          placeholder="0"
          min="0"
          step="any"
          className="w-full border border-line-strong rounded-xl py-3 pl-4 pr-24 text-lg font-semibold text-ink outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted text-sm font-medium pointer-events-none">
          {tDyn(`unitSub.${f.subCategory}`, t(`unit.${f.category}`))}
        </span>
      </div>

      <label className="block mb-2 text-sm font-semibold text-ink">{t("logActivity.date")}</label>
      <div className="mb-5">
        <input
          type="date"
          value={f.date}
          onChange={(e) => f.setDate(e.target.value)}
          min={f.minDate}
          max={f.today}
          className="w-full border border-line-strong rounded-xl py-3 px-4 text-ink outline-none transition-all focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 [color-scheme:light] dark:[color-scheme:dark]"
        />
        <p className="m-0 mt-1.5 text-muted text-xs">{t("logActivity.dateHint", { days: MAX_BACKDATE_DAYS })}</p>
      </div>

      <Alert className="mb-3">{f.error}</Alert>

      <Button variant="gradient" size="full" onClick={handleSave} disabled={f.saving}>
        {f.saving ? t("common.saving") : t(f.editing ? "logActivity.update" : "logActivity.submit")}
      </Button>
    </Modal>
  );
}
