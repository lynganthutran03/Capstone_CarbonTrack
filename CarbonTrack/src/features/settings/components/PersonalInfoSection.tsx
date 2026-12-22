"use client";

import { FaUser, FaUserShield, FaStar, FaBullseye, FaCircleHalfStroke, FaIdCard } from "react-icons/fa6";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import FormField from "@/components/ui/FormField";
import { useTheme } from "@/providers/ThemeProvider";
import type { UserProfile } from "@/types";
import type { SettingsTab } from "../hooks/useSettingsTab";
import SettingsSection from "./SettingsSection";
import SettingsAside, { AsideRow, SettingsLayout } from "./SettingsAside";
import { useT } from "@/i18n/I18nProvider";

const THEME_LABEL = { light: "appearance.light", dark: "appearance.dark", system: "appearance.auto" } as const;

export default function PersonalInfoSection({
  profile,
  name,
  onNameChange,
  error,
  saving,
  onSave,
  onGoTo,
}: {
  profile?: UserProfile;
  name: string;
  onNameChange: (v: string) => void;
  error: string;
  saving: boolean;
  onSave: () => void;
  onGoTo: (t: SettingsTab) => void;
}) {
  const t = useT();
  const { theme } = useTheme();
  const dirty = !!profile && name.trim() !== profile.name;

  return (
    <SettingsLayout
      main={
        <SettingsSection icon={<FaUser size={16} />} iconCls="text-brand-600 bg-brand-50" title={t("settings.personalInfo")}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label={t("settings.displayName")}>
              <Input type="text" value={name} onChange={(e) => onNameChange(e.target.value)} maxLength={50} />
            </FormField>
            <FormField label={t("common.email")}>
              <Input type="email" value={profile?.email ?? ""} readOnly className="bg-subtle text-muted cursor-not-allowed" />
            </FormField>
          </div>
          <p className="m-0 -mt-1 text-muted text-xs">
            {t("settings.nameHint")}
          </p>
          <Alert>{error}</Alert>
          <div className="flex justify-end gap-3">
            <Button variant="outline" size="sm" onClick={() => profile && onNameChange(profile.name)} disabled={!dirty || saving}>
              {t("settings.reset")}
            </Button>
            <Button variant="gradient" size="sm" className="px-6" onClick={onSave} disabled={saving || !dirty}>
              {saving ? t("common.saving") : t("settings.saveChanges")}
            </Button>
          </div>
        </SettingsSection>
      }
      aside={
        <SettingsAside title={t("settings.accountOverview")} icon={<FaIdCard size={14} />}>
          <AsideRow label={t("settings.role")}>
            {profile?.role === "ADMIN" ? (
              <Badge tone="brand" variant="solid" size="sm" icon={<FaUserShield size={11} />}>
                {t("settings.roleAdmin")}
              </Badge>
            ) : (
              <Badge tone="neutral" variant="outline" size="sm">
                {t("settings.roleUser")}
              </Badge>
            )}
          </AsideRow>
          <AsideRow label={t("settings.challengePoints")}>
            <span className="inline-flex items-center gap-1 text-brand-600">
              <FaStar size={12} /> {(profile?.points ?? 0).toLocaleString()}
            </span>
          </AsideRow>
          <AsideRow label={t("settings.yearlyGoal")}>
            <button onClick={() => onGoTo("tracking")} className="inline-flex items-center gap-1 hover:text-brand-600">
              <FaBullseye size={12} /> {(profile?.yearlyGoalKg ?? 0).toLocaleString()} kg
            </button>
          </AsideRow>
          <AsideRow label={t("settings.themeRow")}>
            <button onClick={() => onGoTo("appearance")} className="inline-flex items-center gap-1 hover:text-brand-600">
              <FaCircleHalfStroke size={12} /> {t(THEME_LABEL[theme])}
            </button>
          </AsideRow>
        </SettingsAside>
      }
    />
  );
}
