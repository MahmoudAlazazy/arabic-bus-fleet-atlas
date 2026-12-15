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
const TOKEN_KEY = "wasalni-admin-token";
const REFRESH_KEY = "wasalni-admin-refresh";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

function readStoredToken(): string | null {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

let accessToken: string | null = readStoredToken();
let refreshToken: string | null = (() => {
  try {
    return window.sessionStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
})();

export function setToken(token: string | null) {
  accessToken = token;
  try {
    if (token) window.sessionStorage.setItem(TOKEN_KEY, token);
    else window.sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // A browser with storage turned off still works for this tab.
  }
}

export function hasToken() {
  return Boolean(accessToken);
}

function rememberRefresh(token: string | null) {
  refreshToken = token;
  try {
    if (token) window.sessionStorage.setItem(REFRESH_KEY, token);
    else window.sessionStorage.removeItem(REFRESH_KEY);
  } catch {
    // Storage off: the refresh token lives for this tab only.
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

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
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
    if (response.status === 401) setToken(null);
    throw new ApiError(response.status, code, message);
  }
  return (parsed as { data?: T }).data as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};

export async function signInAsAdmin(email: string, password: string) {
  const data = await api.post<{ access_token: string; refresh_token?: string }>("/auth/login", {
    email,
    password,
  });
  setToken(data.access_token);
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
