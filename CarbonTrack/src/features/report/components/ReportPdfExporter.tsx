"use client";

import { useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { useAsync } from "@/hooks/useAsync";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { getActivities } from "@/features/activities/services/activity.service";
import { getRecommendations } from "@/features/recommendations/services/recommendation.service";
import { getProfile } from "@/services/user.service";
import { DEFAULT_YEARLY_GOAL_KG } from "@/constants/app";
import { monthlyGoalOf } from "@/utils/emission";
import { errorMessage } from "@/utils/error";
import { buildReport } from "../utils/buildReport";
import { downloadReportPdf, reportFileName } from "../utils/downloadReportPdf";
import MonthlyReportView from "./MonthlyReportView";

export default function ReportPdfExporter({
  monthKey,
  onDone,
}: {
  monthKey: string;
  onDone: (error: string | null) => void;
}) {
  const user = useCurrentUser();
  const activities = useAsync(getActivities, []);
  const profile = useAsync(getProfile, []);
  const recs = useAsync(() => getRecommendations(monthKey).catch(() => null), [monthKey]);

  const loading = activities.loading || profile.loading || recs.loading;
  const yearlyGoal = profile.data?.yearlyGoalKg ?? DEFAULT_YEARLY_GOAL_KG;
  const userName = profile.data?.name ?? user?.name ?? "";
  const report = useMemo(
    () => buildReport(activities.data ?? [], monthKey, monthlyGoalOf(yearlyGoal)),
    [activities.data, monthKey, yearlyGoal]
  );

  const articleRef = useRef<HTMLElement>(null);
  const started = useRef(false);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    if (loading || started.current) return;
    started.current = true;
    if (activities.error) {
      onDoneRef.current(activities.error);
      return;
    }
    const el = articleRef.current;
    if (!el) {
      onDoneRef.current("");
      return;
    }
    downloadReportPdf(el, reportFileName(monthKey, userName)).then(
      () => onDoneRef.current(null),
      (e) => onDoneRef.current(errorMessage(e, ""))
    );
  }, [loading, activities.error, monthKey, userName]);

  if (loading || activities.error) return null;

  return createPortal(
    <div
      aria-hidden
      style={{ position: "fixed", left: -10000, top: 0, width: 794, pointerEvents: "none" }}
    >
      <MonthlyReportView
        articleRef={articleRef}
        report={report}
        userName={userName}
        recommendations={recs.data?.recommendations ?? []}
      />
    </div>,
    document.body
  );
}
