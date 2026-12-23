"use client";

import Input from "@/components/ui/Input";
import { useI18n } from "@/i18n/I18nProvider";
import { matchLabel, unitLabel } from "../utils";
import { CHALLENGE_MIN_DEFAULTS } from "@/constants/categories";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import FormField from "@/components/ui/FormField";
import type { MatchType } from "../types";
import { matchValuesFor, type ChallengeForm } from "../hooks/useAdminChallenges";

export default function CreateChallengeForm({
  form,
  onChange,
  onMatchTypeChange,
  error,
  creating,
  onSubmit,
}: {
  form: ChallengeForm;
  onChange: (patch: Partial<ChallengeForm>) => void;
  onMatchTypeChange: (t: MatchType) => void;
  error: string;
  creating: boolean;
  onSubmit: () => void;
}) {
  const { t, tDyn } = useI18n();
  const minDefault = form.matchType === "SUBCATEGORY" ? CHALLENGE_MIN_DEFAULTS[form.matchValue] : undefined;
  const MATCH_TYPE_OPTIONS = [
    { label: t("adminChallenges.matchTypeSub"), value: "SUBCATEGORY" },
    { label: t("adminChallenges.matchTypeCat"), value: "CATEGORY" },
  ];
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField label={t("adminChallenges.formTitle")}>
          <Input placeholder={t("adminChallenges.formTitlePh")} value={form.title} onChange={(e) => onChange({ title: e.target.value })} />
        </FormField>
        <FormField label={t("adminChallenges.formDesc")}>
          <Input
            placeholder={t("adminChallenges.formDescPh")}
            value={form.description}
            onChange={(e) => onChange({ description: e.target.value })}
          />
        </FormField>
        <FormField label={t("adminChallenges.matchType")}>
          <Select value={form.matchType} onChange={(v) => onMatchTypeChange(v as MatchType)} options={MATCH_TYPE_OPTIONS} />
        </FormField>
        <FormField label={t("adminChallenges.matchValue")}>
          <Select
            value={form.matchValue}
            onChange={(v) => onChange({ matchValue: v })}
            options={matchValuesFor(form.matchType).map((v) => ({ label: matchLabel({ matchType: form.matchType, matchValue: v }, tDyn), value: v }))}
          />
        </FormField>
        <FormField label={t("adminChallenges.targetTimes")}>
          <Input type="number" min={1} value={form.target} onChange={(e) => onChange({ target: Number(e.target.value) })} />
        </FormField>
        <FormField label={t("adminChallenges.colPoints")}>
          <Input type="number" min={1} value={form.points} onChange={(e) => onChange({ points: Number(e.target.value) })} />
        </FormField>
        {minDefault && (
          <FormField label={t("adminChallenges.minAmount", { unit: unitLabel(minDefault.unit, t) })}>
            <Input
              type="number"
              min={0}
              step="any"
              placeholder={t("adminChallenges.minAmountPh", { min: minDefault.min })}
              value={form.minAmount}
              onChange={(e) => onChange({ minAmount: e.target.value })}
            />
          </FormField>
        )}
      </div>
      <Alert className="mt-4">{error}</Alert>
      <Button variant="gradient" onClick={onSubmit} disabled={creating} className="mt-5 w-full">
        {creating ? t("adminChallenges.creating") : t("adminChallenges.create")}
      </Button>
    </div>
  );
}
