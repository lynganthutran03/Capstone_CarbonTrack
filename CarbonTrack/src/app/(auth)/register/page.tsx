"use client";

import Link from "next/link";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/ui/PasswordInput";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import SocialLogin from "@/features/auth/components/SocialLogin";
import { useRegisterForm } from "@/features/auth/hooks/useRegisterForm";
import { FaSeedling } from "react-icons/fa6";
import { useT } from "@/i18n/I18nProvider";

export default function RegisterPage() {
  const t = useT();
  const f = useRegisterForm();

  return (
    <div className="w-full">
      <h1 className="text-3xl font-extrabold text-ink mb-1 flex items-center gap-3">
        {t("register.title")} <FaSeedling className="text-brand-500" size={26} />
      </h1>
      <p className="text-muted mb-8">{t("register.subtitle")}</p>

      <form className="flex flex-col" onSubmit={f.submit}>
        <label className="text-sm font-medium text-ink mb-1">{t("register.name")}</label>
        <div className="mb-4">
          <Input type="text" placeholder={t("register.namePlaceholder")} value={f.name} onChange={(e) => f.setName(e.target.value)} maxLength={50} required />
        </div>

        <label className="text-sm font-medium text-ink mb-1">{t("common.email")}</label>
        <div className="mb-4">
          <Input
            type="email"
            placeholder="you@example.com"
            value={f.email}
            onChange={(e) => f.setEmail(e.target.value)}
            required
          />
        </div>

        <label className="text-sm font-medium text-ink mb-1">{t("common.password")}</label>
        <div className="mb-4">
          <PasswordInput
            placeholder="••••••••"
            value={f.password}
            onChange={(e) => f.setPassword(e.target.value)}
            required
          />
        </div>

        <label className="text-sm font-medium text-ink mb-1">{t("register.confirmPassword")}</label>
        <div className="mb-5">
          <PasswordInput
            placeholder="••••••••"
            value={f.confirm}
            onChange={(e) => f.setConfirm(e.target.value)}
            required
          />
        </div>

        <Alert className="mb-3">{f.error}</Alert>

        <Button type="submit" variant="gradient" size="full" disabled={f.loading}>
          {f.loading ? t("register.submitting") : t("register.submit")}
        </Button>
      </form>

      <SocialLogin label={t("register.google")} />

      <p className="text-center mt-8 text-sm text-muted">
        {t("register.haveAccount")}{" "}
        <Link href="/login" className="text-brand-600 font-semibold hover:underline">
          {t("register.login")}
        </Link>
      </p>
    </div>
  );
}
