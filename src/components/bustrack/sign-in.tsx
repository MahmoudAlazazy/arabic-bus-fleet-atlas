import { useState } from "react";
import { signInAsAdmin } from "@/lib/api-client";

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

      <style>{`
        .signin-root {
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 32px 18px;
          background: #f4f5f7;
          color: #101828;
          font-family: "IBM Plex Sans Arabic", "IBM Plex Sans", system-ui, sans-serif;
        }
        .signin-shell {
          width: 100%;
          max-width: 430px;
          display: grid;
          gap: 18px;
          justify-items: center;
        }
        .signin-card {
          width: 100%;
          background: #ffffff;
          border: 1px solid #e4e7ec;
          border-radius: 18px;
          padding: 28px 26px 24px;
          box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04), 0 12px 32px -18px rgba(16, 24, 40, 0.22);
        }
        .signin-head { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
        .signin-mark {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: #fff2e8;
          color: #e85d00;
          flex: 0 0 auto;
        }
        .signin-kicker { font-size: 13px; font-weight: 600; color: #475467; letter-spacing: 0.01em; }
        .signin-title { margin: 0 0 6px; font-size: 23px; font-weight: 700; color: #0f172a; letter-spacing: -0.01em; }
        .signin-sub { margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #667085; }
        .signin-form { display: grid; gap: 16px; }
        .signin-field { display: grid; gap: 7px; }
        .signin-label { font-size: 13px; font-weight: 600; color: #344054; }
        .signin-input {
          width: 100%;
          height: 48px;
          padding: 0 14px;
          border: 1px solid #cfd4dc;
          border-radius: 11px;
          background: #ffffff;
          color: #101828;
          font-family: inherit;
          font-size: 16px;
          line-height: 48px;
          text-align: left;
          transition: border-color 140ms ease, box-shadow 140ms ease;
          -webkit-appearance: none;
          appearance: none;
        }
        .signin-input::placeholder { color: #98a2b3; opacity: 1; }
        .signin-input:hover { border-color: #b6bdc9; }
        .signin-input:focus {
          outline: none;
          border-color: #ff6a00;
          box-shadow: 0 0 0 3px rgba(255, 106, 0, 0.18);
        }
        .signin-input:-webkit-autofill {
          -webkit-text-fill-color: #101828;
          -webkit-box-shadow: 0 0 0 40px #ffffff inset;
        }
        .signin-error {
          margin: 0;
          padding: 10px 12px;
          border-radius: 10px;
          font-size: 13.5px;
          color: #b42318;
          background: #fef3f2;
          border: 1px solid #fda29b;
        }
        .signin-submit {
          height: 50px;
          margin-top: 4px;
          border: 0;
          border-radius: 12px;
          background: #ff6a00;
          color: #ffffff;
          font-family: inherit;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: background 140ms ease, transform 140ms ease;
        }
        .signin-submit:hover:not(:disabled) { background: #e85d00; }
        .signin-submit:active:not(:disabled) { transform: translateY(1px); }
        .signin-submit:disabled { cursor: progress; background: #ffa96b; }
        .signin-note { margin: 18px 0 0; font-size: 12.5px; line-height: 1.6; color: #98a2b3; text-align: center; }
        .signin-foot { margin: 0; font-size: 12px; color: #98a2b3; }
      `}</style>
    </div>
  );
}
