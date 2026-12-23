"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/I18nProvider";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ProgressBar from "@/components/ui/ProgressBar";
import { categoryColor } from "@/constants/categories";
import type { ChallengeView } from "@/features/challenges/types";
import type { Recommendation } from "../types";
import ActivityIconBox from "@/features/activities/components/ActivityIconBox";
import { recDescription, recTitle } from "../utils";

const DIFFICULTY_TONE = { EASY: "success", MEDIUM: "warning", HARD: "danger" } as const;

export default function RecommendationCard({
  rec,
  challenge,
  isTop,
  applying,
  onApply,
}: {
  rec: Recommendation;
  challenge?: ChallengeView;
  isTop: boolean;
  applying: boolean;
  onApply: () => void;
}) {
  const { t, tDyn } = useI18n();
  const done = challenge?.status === "COMPLETED";

  return (
    <div className="bg-surface rounded-2xl shadow-card p-5 flex flex-wrap items-center gap-5">
      <div className="relative shrink-0">
        <ActivityIconBox value={rec.challengeMatch ?? rec.source} size="lg" />
        {isTop && (
          <span className="absolute -top-2 -right-2 bg-gradient-sunrise text-white text-[0.65rem] font-bold px-1.5 py-0.5 rounded-full">
            {t("recommendations.top")}
          </span>
        )}
      </div>

      <div className="flex-1 min-w-[220px]">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <h4 className="m-0 font-bold text-ink text-[1rem]">{recTitle(rec, tDyn)}</h4>
          <Badge tone={DIFFICULTY_TONE[rec.difficulty]} variant="outline" size="sm">
            {t(`recommendations.difficulty.${rec.difficulty}`)}
          </Badge>
        </div>
        <p className="m-0 text-muted text-[0.85rem]">{recDescription(rec, tDyn)}</p>
        <p className="m-0 mt-1 text-[0.8rem] flex items-center gap-1.5 text-muted">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: categoryColor(rec.category) }} />
          {t("recommendations.basedOn", { source: tDyn(`sub.${rec.source}`, tDyn(`category.${rec.source}`, rec.source)) })}
        </p>
        {challenge && (
          <div className="mt-3">
            <ProgressBar value={challenge.progress} max={challenge.target} done={done} />
            <p className="m-0 mt-1 text-[0.75rem] text-muted">
              {done
                ? t("recommendations.challengeDone")
                : t("recommendations.challengeProgress", {
                    progress: challenge.progress,
                    target: challenge.target,
                    value: rec.challengeMatch ? tDyn(`sub.${rec.challengeMatch}`, rec.challengeMatch) : "",
                  })}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col items-end gap-2 ml-auto">
        <div className="text-right">
          <div className="text-[0.75rem] text-muted">{t("recommendations.saveUpTo")}</div>
          <div className="text-xl font-extrabold text-brand-600">
            {rec.estimatedSavingKg}
            <span className="text-[0.8rem] font-semibold text-muted"> kg CO₂e</span>
          </div>
        </div>
        {rec.challengeMatch &&
          (challenge ? (
            <Link href="/challenges" className="no-underline">
              <Badge tone={done ? "warning" : "success"} dot>
                {done ? t("challenges.completed") : t("recommendations.inChallenges")}
              </Badge>
            </Link>
          ) : (
            <Button variant="gradient" size="sm" onClick={onApply} disabled={applying}>
              {applying ? t("recommendations.starting") : t("recommendations.start")}
            </Button>
          ))}
      </div>
    </div>
  );
}
