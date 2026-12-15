import { beforeEach, describe, expect, it, vi } from "vitest";

// Control tests for the console's session handling. They mock fetch, so they
// never touch the deployed API.

const TOKEN_KEY = "wasalni-admin-token";
const REFRESH_KEY = "wasalni-admin-refresh";

type Reply = { status: number; body: unknown };

function reply({ status, body }: Reply) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function fetchQueue(replies: Reply[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  const mock = vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const next = replies.shift();
    if (!next) throw new Error(`unexpected fetch: ${url}`);
    return reply(next);
  });
  globalThis.fetch = mock as unknown as typeof fetch;
  return calls;
}

function authHeader(init: RequestInit): string | undefined {
  const headers = (init.headers ?? {}) as Record<string, string>;
  return headers.authorization;
}

async function loadClient() {
  vi.resetModules();
  return await import("./api-client");
}

beforeEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("api-client session controls", () => {
  it("sends no authorization header while signed out", async () => {
    const calls = fetchQueue([{ status: 200, body: { data: { ok: true } } }]);
    const { api } = await loadClient();

    await api.get("/admin/overview");

    expect(calls).toHaveLength(1);
    expect(authHeader(calls[0]!.init)).toBeUndefined();
  });

  it("keeps the server's words for a failed request, as plain text", async () => {
    const payload = "<img src=x onerror=alert(1)>";
    fetchQueue([{ status: 400, body: { error: { code: "bad_request", message: payload } } }]);
    const { api, ApiError } = await loadClient();

    const failure = await api.get("/admin/vehicles").catch((e: unknown) => e);

    expect(failure).toBeInstanceOf(ApiError);
    // The message is carried verbatim as a string. It is rendered by React as a
    // text node, so the markup below can never become an element.
    expect((failure as Error).message).toBe(payload);
  });

  it("does not repeat the server's text for an expired session", async () => {
    fetchQueue([
      {
        status: 401,
        body: { error: { code: "token_expired", message: "jwt expired at 2026-12-15" } },
      },
    ]);
    const { api } = await loadClient();

    const failure = await api.get("/admin/overview").catch((e: unknown) => e);

    expect((failure as Error).message).toBe("الجلسة انتهت، سجّل الدخول من جديد");
  });

  it("renews an expired token once and replays the request", async () => {
    const calls = fetchQueue([
      { status: 401, body: { error: { code: "token_expired", message: "expired" } } },
      { status: 200, body: { data: { access_token: "t2", refresh_token: "r2", expires_in: 900 } } },
      { status: 200, body: { data: { ok: true } } },
    ]);
    window.localStorage.setItem(REFRESH_KEY, "r1");
    const { api, setToken } = await loadClient();
    // 30s of life left means the client already treats it as stale.
    setToken("t1", 30);

    await api.get("/admin/overview");

    expect(calls.map((c) => c.url)).toEqual([
      expect.stringContaining("/admin/overview"),
      expect.stringContaining("/auth/refresh"),
      expect.stringContaining("/admin/overview"),
    ]);
    expect(authHeader(calls[2]!.init)).toBe("Bearer t2");
    expect(window.localStorage.getItem(TOKEN_KEY)).toBe("t2");
    expect(window.localStorage.getItem(REFRESH_KEY)).toBe("r2");
  });

  it("forgets the access token when a refused session cannot be renewed", async () => {
    fetchQueue([{ status: 401, body: { error: { code: "token_expired", message: "expired" } } }]);
    const { api, setToken } = await loadClient();
    setToken("t1", 900);

    await api.get("/admin/overview").catch(() => undefined);

    expect(window.localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it("sends the refresh token on sign out and clears everything local", async () => {
    const calls = fetchQueue([
      { status: 200, body: { data: { access_token: "t1", refresh_token: "r1", expires_in: 900 } } },
      { status: 200, body: { data: {} } },
    ]);
    const { signInAsAdmin, signOut } = await loadClient();

    await signInAsAdmin("operator@example.com", "not-a-real-password");
    await signOut();

    expect(calls).toHaveLength(2);
    expect(window.localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(window.localStorage.getItem(REFRESH_KEY)).toBeNull();
    const body = JSON.parse(String(calls[1]?.init.body ?? "{}"));
    expect(body.refresh_token).toBe("r1");
  });

  it("treats a missing refresh token as the end of the session", async () => {
    const { restoreSession } = await loadClient();
    window.localStorage.setItem(TOKEN_KEY, "stale");

    await expect(restoreSession()).resolves.toBe(false);
    expect(window.localStorage.getItem(TOKEN_KEY)).toBeNull();
  });
});
