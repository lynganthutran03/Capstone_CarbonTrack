import type { AuthResponse, AuthUser } from "@/types";

const TOKEN_KEY = "ct_token";
const USER_KEY = "ct_user";

export const USER_UPDATED_EVENT = "ct-user-updated";

const isBrowser = () => typeof window !== "undefined";

function clearAll() {
  for (const store of [localStorage, sessionStorage]) {
    store.removeItem(TOKEN_KEY);
    store.removeItem(USER_KEY);
  }
}

export function saveSession(data: AuthResponse, remember = true) {
  const { token, ...user } = data;
  clearAll();
  const store = remember ? localStorage : sessionStorage;
  store.setItem(TOKEN_KEY, token);
  store.setItem(USER_KEY, JSON.stringify(user));
}

export function getToken(): string | null {
  if (!isBrowser()) return null;
  return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  if (!isBrowser()) return null;
  const raw = localStorage.getItem(USER_KEY) ?? sessionStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as AuthUser) : null;
}

export function updateStoredUser(patch: Partial<AuthUser>) {
  if (!isBrowser()) return;
  const current = getStoredUser();
  if (!current) return;
  const store = localStorage.getItem(USER_KEY) ? localStorage : sessionStorage;
  store.setItem(USER_KEY, JSON.stringify({ ...current, ...patch }));
  window.dispatchEvent(new Event(USER_UPDATED_EVENT));
}

export function updateToken(token: string) {
  if (!isBrowser()) return;
  const store = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
  store.setItem(TOKEN_KEY, token);
}

export const isLoggedIn = () => !!getToken();

export function clearSession() {
  if (isBrowser()) clearAll();
}
