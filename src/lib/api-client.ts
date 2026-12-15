/**
 * The dashboard talks to the same Wasalni API the two apps use. The admin signs
 * in once and the token is kept for the session.
 */
const env = import.meta.env as Record<string, string | undefined>;
const BASE_URL = env["VITE_WASALNI_API_URL"] ?? "https://wasalni-api-65v8.onrender.com";
const PREFIX = `${BASE_URL}/api/v1`;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

let accessToken: string | null = null;

export function setToken(token: string | null) {
  accessToken = token;
}

export function hasToken() {
  return Boolean(accessToken);
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${PREFIX}${path}`, {
    method,
    headers: {
      accept: "application/json",
      ...(body ? { "content-type": "application/json" } : {}),
      ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await response.text();
  const parsed = text ? JSON.parse(text) : {};
  if (!response.ok) {
    const error = parsed?.error ?? {};
    throw new ApiError(
      response.status,
      error.code ?? "request_failed",
      error.message ?? "حصل خطأ، جرّب تاني",
    );
  }
  return parsed.data as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
};

export async function signInAsAdmin(email: string, password: string) {
  const data = await api.post<{ access_token: string }>("/auth/login", { email, password });
  setToken(data.access_token);
  return data.access_token;
}
