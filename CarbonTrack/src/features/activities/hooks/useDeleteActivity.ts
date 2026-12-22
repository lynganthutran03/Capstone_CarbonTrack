"use client";

import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { errorMessage } from "@/utils/error";
import { useI18n } from "@/i18n/I18nProvider";
import type { Activity } from "../types";
import { deleteActivity } from "../services/activity.service";
import { notifyActivityLogged } from "../events";

export function useDeleteActivity() {
  const { t, tDyn } = useI18n();
  const confirm = useConfirm();
  const toast = useToast();

  return async (a: Activity) => {
    const ok = await confirm({
      title: t("history.deleteTitle"),
      message: t("history.deleteMessage", {
        name: tDyn(`sub.${a.activity}`, a.activity),
        detail: a.detail,
        date: a.date,
      }),
      confirmText: t("common.delete"),
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteActivity(a.id);
      notifyActivityLogged();
      toast.success(t("history.deleted"));
    } catch (e) {
      toast.error(errorMessage(e, t("history.deleteFailed")));
    }
  };
}
