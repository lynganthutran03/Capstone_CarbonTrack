"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { Role } from "@/types";
import { USER_UPDATED_EVENT, getStoredUser, isLoggedIn } from "@/services/session";
import { getProfile } from "@/services/user.service";

type AuthState = "anonymous" | "forbidden" | "allowed";

function subscribeSession(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(USER_UPDATED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(USER_UPDATED_EVENT, onChange);
  };
}

export function useRequireAuth(role?: Role): boolean {
  const router = useRouter();
  const state = useSyncExternalStore<AuthState | null>(
    subscribeSession,
    () => {
      if (!isLoggedIn()) return "anonymous";
      if (role && getStoredUser()?.role !== role) return "forbidden";
      return "allowed";
    },
    () => null
  );

  useEffect(() => {
    if (state === "anonymous") router.replace("/login");
    else if (state === "forbidden") router.replace("/home");
  }, [state, router]);

  useEffect(() => {
    if (state === "allowed" && !role) getProfile().catch(() => {});
  }, [state, role]);

  return state === "allowed";
}
