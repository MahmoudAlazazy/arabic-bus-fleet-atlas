/**
 * The dashboard talks to the same Wasalni API the two apps use. The admin signs
 * in once and the token is kept for the browser session, so a refresh on a deep
 * path stays signed in instead of dropping back to the form.
 */
const env = import.meta.env as Record<string, string | undefined>;
const BASE_URL = (env["VITE_WASALNI_API_URL"] ?? "https://wasalni-api-65v8.onrender.com").replace(
  /\/+$/,
  "",
);
const PREFIX = `${BASE_URL}/api/v1`;
// localStorage, not sessionStorage: closing the browser must not end the
// session. Signing out is what ends it, plus a refused refresh.
const TOKEN_KEY = "wasalni-admin-token";
const REFRESH_KEY = "wasalni-admin-refresh";
const EXPIRY_KEY = "wasalni-admin-expiry";

function readStore(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeStore(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Storage off: the session lasts for this tab only.
  }
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

let accessToken: string | null = readStore(TOKEN_KEY);
let refreshToken: string | null = readStore(REFRESH_KEY);
let expiresAt: number = Number(readStore(EXPIRY_KEY) ?? 0);

export function setToken(token: string | null, expiresInSeconds?: number) {
  accessToken = token;
  writeStore(TOKEN_KEY, token);
  if (token) {
    // Renew a minute before the server would refuse it.
    const ttl = typeof expiresInSeconds === "number" ? expiresInSeconds : 900;
    expiresAt = Date.now() + Math.max(0, ttl - 60) * 1000;
    writeStore(EXPIRY_KEY, String(expiresAt));
  }
  if (!token) {
    expiresAt = 0;
    writeStore(EXPIRY_KEY, null);
  }
}

export function hasToken() {
  return Boolean(accessToken);
}

function rememberRefresh(token: string | null) {
  refreshToken = token;
  writeStore(REFRESH_KEY, token);
}

/** True while the access token the server gave us has not expired. */
export function hasFreshToken() {
  return Boolean(accessToken) && Date.now() < expiresAt;
}

/**
 * Puts a stored session back to work: a still-valid access token is kept, an
 * expired one is renewed with the refresh token. False means the session is
 * really over and the sign-in form is the right screen.
 */
export async function restoreSession(): Promise<boolean> {
  if (hasFreshToken()) return true;
  if (!refreshToken) {
    setToken(null);
    return false;
  }
  try {
    const data = await api.post<{ access_token: string; refresh_token?: string; expires_in?: number }>(
      "/auth/refresh",
      { refresh_token: refreshToken },
    );
    setToken(data.access_token, data.expires_in ?? 900);
    rememberRefresh(data.refresh_token ?? refreshToken);
    return true;
  } catch {
    setToken(null);
    rememberRefresh(null);
    return false;
  }
}

/** The server's own words for a failed request, including field-level details. */
function errorMessage(parsed: unknown, status: number): { code: string; message: string } {
  const error = (parsed as { error?: { code?: string; message?: string; details?: unknown } })?.error;
  const code = error?.code ?? "request_failed";
  const base = error?.message ?? "حصل خطأ، جرّب تاني";
  const details = Array.isArray(error?.details) ? (error.details as { path?: string; message?: string }[]) : [];
  const extra = details
    .map((detail) => {
      const where = typeof detail?.path === "string" ? detail.path : "";
      const why = typeof detail?.message === "string" ? detail.message : "";
      return [where, why].filter(Boolean).join(": ");
    })
    .filter(Boolean)
    .join(" · ");
  if (status === 401) return { code, message: "الجلسة انتهت، سجّل الدخول من جديد" };
  return { code, message: extra ? `${base} (${extra})` : base };
}

async function send<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${PREFIX}${path}`, {
      method,
      headers: {
        accept: "application/json",
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
        ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError(0, "network_error", "مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني");
  }
  const raw = await response.text();
  let parsed: unknown = {};
  if (raw) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new ApiError(response.status, "bad_response", "رد السيرفر مش مفهوم");
    }
  }
  if (!response.ok) {
    const { code, message } = errorMessage(parsed, response.status);
    throw new ApiError(response.status, code, message);
  }
  return (parsed as { data?: T }).data as T;
}

/** A refused access token gets one silent renewal before the caller sees an error. */
async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  try {
    return await send<T>(method, path, body);
  } catch (failure) {
    if (failure instanceof ApiError && failure.status === 401 && refreshToken) {
      const renewed = await restoreSession();
      if (renewed) return await send<T>(method, path, body);
    }
    if (failure instanceof ApiError && failure.status === 401) setToken(null);
    throw failure;
  }
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};

export async function signInAsAdmin(email: string, password: string) {
  const data = await api.post<{
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
  }>("/auth/login", { email, password });
  setToken(data.access_token, data.expires_in ?? 900);
  rememberRefresh(data.refresh_token ?? null);
  return data.access_token;
}

/**
 * Ends the server session and forgets the token either way. The API needs the
 * refresh token to close the session, so it is sent before anything is cleared.
 */
export async function signOut() {
  const token = refreshToken;
  try {
    await api.post("/auth/logout", token ? { refresh_token: token } : {});
  } catch {
    // The token is dropped locally even when the server call fails.
  }
  setToken(null);
  rememberRefresh(null);
}
