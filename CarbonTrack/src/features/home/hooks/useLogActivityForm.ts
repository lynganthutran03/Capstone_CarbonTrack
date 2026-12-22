"use client";

import { useCallback, useState } from "react";
import { CATEGORY_CONFIG } from "@/constants/categories";
import { errorMessage } from "@/utils/error";
import { addDays, ddmmyyyyToIso, localIsoDate } from "@/utils/date";
import type { Activity, Category } from "@/features/activities/types";
import { logActivity, updateActivity } from "@/features/activities/services/activity.service";
import { notifyActivityLogged } from "@/features/activities/events";
import { useT } from "@/i18n/I18nProvider";

export const MAX_BACKDATE_DAYS = 30;

const firstSub = (c: Category) => CATEGORY_CONFIG[c].subCategories[0].value;

const amountOf = (a: Activity) => a.detail.split(" ")[0] ?? "";

export function useLogActivityForm(onSaved?: () => void) {
  const t = useT();
  const [editing, setEditing] = useState<Activity | null>(null);
  const [category, setCategoryState] = useState<Category>("Transport");
  const [subCategory, setSubCategory] = useState(firstSub("Transport"));
  const [amount, setAmount] = useState("10");
  const [date, setDate] = useState(() => localIsoDate());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const today = localIsoDate();
  const minDate = localIsoDate(addDays(new Date(), -MAX_BACKDATE_DAYS));

  const reset = useCallback((activity?: Activity | null) => {
    setError("");
    if (activity) {
      setEditing(activity);
      setCategoryState(activity.category);
      setSubCategory(activity.activity);
      setAmount(amountOf(activity));
      setDate(ddmmyyyyToIso(activity.date));
    } else {
      setEditing(null);
      setCategoryState("Transport");
      setSubCategory(firstSub("Transport"));
      setAmount("10");
      setDate(localIsoDate());
    }
  }, []);

  const setCategory = (c: Category) => {
    if (editing) return;
    setCategoryState(c);
    setSubCategory(firstSub(c));
    setAmount("");
    setError("");
  };

  const dateChanged = !editing || ddmmyyyyToIso(editing.date) !== date;

  const save = async (): Promise<boolean> => {
    const value = parseFloat(amount);
    if (!value || value <= 0) {
      setError(t("logActivity.invalidAmount"));
      return false;
    }
    if (!date || (dateChanged && (date > today || date < minDate))) {
      setError(t("logActivity.invalidDate", { days: MAX_BACKDATE_DAYS }));
      return false;
    }
    setError("");
    setSaving(true);
    try {
      const input = { category, subCategory, amount: value, date };
      if (editing) {
        await updateActivity(editing.id, input);
      } else {
        await logActivity(input);
      }
      notifyActivityLogged();
      onSaved?.();
      return true;
    } catch (e) {
      setError(errorMessage(e, t("logActivity.failed")));
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    editing: !!editing,
    category,
    setCategory,
    subCategory,
    setSubCategory,
    amount,
    setAmount,
    date,
    setDate,
    today,
    minDate: editing && ddmmyyyyToIso(editing.date) < minDate ? ddmmyyyyToIso(editing.date) : minDate,
    saving,
    error,
    save,
    reset,
  };
}
