import { API_URL } from "@/constants/app";
import { clearSession, getToken } from "./session";
import { tStatic } from "@/i18n/I18nProvider";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
  errors?: Record<number, string>;
}

async function readError(res: Response): Promise<string> {
  try {
    const body = await res.json();
    return body.message || body.error || tStatic("ui.errorCode", { code: res.status });
  } catch {
    return tStatic("ui.errorCode", { code: res.status });
  }
}

export async function request<T = void>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, errors } = opts;
  const token = auth ? getToken() : null;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && token) {
    clearSession();
    if (!window.location.pathname.startsWith("/login")) window.location.replace("/login");
  }
  if (!res.ok) {
    const fallback = res.status === 429 ? tStatic("ui.tooManyRequests") : undefined;
    throw new ApiError(res.status, errors?.[res.status] ?? fallback ?? (await readError(res)));
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export function query(params: Record<string, string | number | undefined | null>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}
