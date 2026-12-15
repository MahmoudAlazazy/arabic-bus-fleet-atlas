import { useState } from "react";
import { signInAsAdmin } from "@/lib/api-client";
import "@/signin.css";

/**
 * The dashboard is behind the fleet admin's own account on the API.
 *
 * Light, quiet and readable: the two fields are the only thing that matters
 * here, so they get a real border, a label above, 16px text and an obvious
 * focus ring. No blurred or animated background layers, nothing sitting on top
 * of the inputs.
 */
export function SignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signInAsAdmin(email.trim(), password);
      onSignedIn();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "مش قادر أسجل الدخول");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div dir="rtl" className="signin-root">
      <main className="signin-shell">
        <section className="signin-card">
          <header className="signin-head">
            <span className="signin-mark" aria-hidden>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                <path d="M4 16V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9" />
                <path d="M4 11h16" />
                <circle cx="7.5" cy="16.5" r="1.6" />
                <circle cx="16.5" cy="16.5" r="1.6" />
              </svg>
            </span>
            <span className="signin-kicker">وصلني · إدارة الأسطول</span>
          </header>

          <h1 className="signin-title">دخول إدارة الأسطول</h1>
          <p className="signin-sub">سجّل بحساب المشغّل للوصول إلى اللوحة.</p>

          <form onSubmit={submit} className="signin-form" noValidate>
            <div className="signin-field">
              <label className="signin-label" htmlFor="signin-email">
                البريد الإلكتروني
              </label>
              <input
                id="signin-email"
                className="signin-input"
                type="email"
                dir="ltr"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@wasalni.local"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
              />
            </div>

            <div className="signin-field">
              <label className="signin-label" htmlFor="signin-password">
                كلمة المرور
              </label>
              <input
                id="signin-password"
                className="signin-input"
                type="password"
                dir="ltr"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </div>

            {error ? (
              <p className="signin-error" role="alert">
                {error}
              </p>
            ) : null}

            <button type="submit" className="signin-submit" disabled={busy}>
              {busy ? "بيسجل الدخول..." : "دخول"}
            </button>
          </form>

          <p className="signin-note">كل أتوبيس في الأسطول، على الخريطة في لحظتها.</p>
        </section>
        <p className="signin-foot">وصلني · لوحة إدارة الأسطول</p>
      </main>

    </div>
  );
}
