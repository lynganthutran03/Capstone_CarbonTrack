"use client";

import { useState } from "react";
import { useAsync } from "@/hooks/useAsync";
import { useToast } from "@/components/ui/Toast";
import { errorMessage } from "@/utils/error";
import type { UserProfile } from "@/types";
import { getProfile, updateName } from "@/services/user.service";
import { useT } from "@/i18n/I18nProvider";

export function useProfileSettings() {
  const t = useT();
  const toast = useToast();
  const { data: profile, setData: setProfile } = useAsync<UserProfile>(getProfile, []);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [syncedName, setSyncedName] = useState<string | undefined>();

  if (profile && profile.name !== syncedName) {
    setSyncedName(profile.name);
    setName(profile.name);
  }

  const saveName = async () => {
    if (!name.trim()) {
      setError(t("settings.nameEmpty"));
      return;
    }
    setSaving(true);
    setError("");
    try {
      setProfile(await updateName(name.trim()));
      toast.success(t("settings.nameUpdated"));
    } catch (e) {
      setError(errorMessage(e, t("settings.saveFailed")));
    } finally {
      setSaving(false);
    }
  };

  return { profile, setProfile, name, setName, error, saving, saveName };
}
