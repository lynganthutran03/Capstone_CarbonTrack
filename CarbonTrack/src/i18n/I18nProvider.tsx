"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { readStorage, subscribeStorage, writeStorage } from "@/utils/storage";
import en from "./messages/en";
import vi from "./messages/vi";
import { LOCALES, type Lang, type Messages, type TFunc, type TVars } from "./types";

export const LANG_STORAGE_KEY = "ct_lang";
const DICTS: Record<Lang, Messages> = { en, vi };

interface I18nApi {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: TFunc;
  tDyn: (key: string, fallback: string, vars?: TVars) => string;
  locale: string;
}

const I18nContext = createContext<I18nApi | null>(null);

let currentLang: Lang = "en";

function lookup(dict: Messages, key: string): string | undefined {
  let cur: unknown = dict;
  for (const part of key.split(".")) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return typeof cur === "string" ? cur : undefined;
}

function format(s: string, vars?: TVars) {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
}

function readLang(): Lang {
  const v = readStorage(LANG_STORAGE_KEY);
  return v === "vi" ? "vi" : "en";
}

export const tStatic: TFunc = (key, vars) => format(lookup(DICTS[currentLang], key) ?? lookup(en, key) ?? key, vars);

export const tStaticDyn = (key: string, fallback: string, vars?: TVars) =>
  format(lookup(DICTS[currentLang], key) ?? lookup(en, key) ?? fallback, vars);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribeStorage, readLang, () => "en" as Lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    currentLang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => writeStorage(LANG_STORAGE_KEY, l), []);

  const t = useCallback<TFunc>(
    (key, vars) => format(lookup(DICTS[lang], key) ?? lookup(en, key) ?? key, vars),
    [lang]
  );

  const tDyn = useCallback(
    (key: string, fallback: string, vars?: TVars) => format(lookup(DICTS[lang], key) ?? lookup(en, key) ?? fallback, vars),
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t, tDyn, locale: LOCALES[lang] }), [lang, setLang, t, tDyn]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nApi {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}

export const useT = () => useI18n().t;
