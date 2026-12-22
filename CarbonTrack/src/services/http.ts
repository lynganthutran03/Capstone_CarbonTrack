import { API_URL } from "@/constants/app";
import { clearSession, getToken } from "./session";
import { tStatic, tStaticDyn } from "@/i18n/I18nProvider";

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

interface ErrorBody {
  code?: string | null;
  message?: string;
  error?: string;
  params?: Record<string, string | number>;
}

async function readError(res: Response): Promise<string> {
  const generic = tStatic("ui.errorCode", { code: res.status });
  try {
    const body = (await res.json()) as ErrorBody;
    const fallback = body.message || body.error || generic;
    return body.code ? tStaticDyn(`apiError.${body.code}`, fallback, body.params) : fallback;
  } catch {
    return generic;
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
    throw new ApiError(res.status, errors?.[res.status] ?? (await readError(res)));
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
