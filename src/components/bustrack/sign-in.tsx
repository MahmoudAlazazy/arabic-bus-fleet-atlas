import { useState } from "react";
import { signInAsAdmin } from "@/lib/api-client";

/**
 * The dashboard is behind the fleet admin's own account on the API. This is the
 * only screen that was asked to look rich: dark, layered, orange, with the fleet
 * motif behind it. It is still just email, password, sign in and the server's
 * own error message.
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
      <div className="signin-glow" aria-hidden />
      <div className="signin-grid" aria-hidden />

      <svg className="signin-routes" viewBox="0 0 1200 800" aria-hidden preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="route-line" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff6500" stopOpacity="0" />
            <stop offset="45%" stopColor="#ff8a1f" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ff6500" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M-40 620 C 220 520, 300 300, 520 260 S 900 320, 1240 180" fill="none" stroke="url(#route-line)" strokeWidth="2.5" strokeDasharray="14 12" className="signin-route-a" />
        <path d="M-60 240 C 200 200, 380 420, 620 470 S 980 540, 1260 460" fill="none" stroke="url(#route-line)" strokeWidth="2" strokeDasharray="10 14" className="signin-route-b" />
        <circle r="5" fill="#ff8a1f" className="signin-bus-a">
          <animateMotion dur="16s" repeatCount="indefinite" path="M-40 620 C 220 520, 300 300, 520 260 S 900 320, 1240 180" />
        </circle>
        <circle r="4" fill="#ffb066" className="signin-bus-b">
          <animateMotion dur="22s" repeatCount="indefinite" path="M-60 240 C 200 200, 380 420, 620 470 S 980 540, 1260 460" />
        </circle>
      </svg>

      <main className="signin-shell">
        <section className="signin-brand">
          <p className="signin-kicker">وصلني · إدارة الأسطول</p>
          <h1 className="signin-headline">
            كل أتوبيس في الأسطول،
            <br />
            على الخريطة في لحظتها.
          </h1>
          <p className="signin-lede">
            دخول المشغّل: الخطوط، السائقون، الطلبات والرحلات الجارية في مكان واحد.
          </p>
          <ul className="signin-points">
            <li>مواقع الأتوبيسات لحظة بلحظة</li>
            <li>طلبات الرحلات ومراجعتها</li>
            <li>اعتماد السائقين وحالة كل مركبة</li>
          </ul>
        </section>

        <section className="signin-card">
          <header className="signin-card-head">
            <span className="signin-mark" aria-hidden>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                <path d="M4 16V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9" />
                <path d="M4 11h16" />
                <circle cx="7.5" cy="16.5" r="1.6" />
                <circle cx="16.5" cy="16.5" r="1.6" />
              </svg>
            </span>
            <div>
              <h2 className="signin-title">دخول إدارة الأسطول</h2>
              <p className="signin-sub">سجّل بحساب المشغّل للوصول إلى اللوحة.</p>
            </div>
          </header>

          <form onSubmit={submit} className="signin-form">
            <label className="signin-field">
              <span className="signin-label">البريد الإلكتروني</span>
              <span className="signin-input-wrap">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                  <rect x="3" y="5" width="18" height="14" rx="2.5" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@wasalni.local"
                  autoComplete="username"
                  required
                />
              </span>
            </label>

            <label className="signin-field">
              <span className="signin-label">كلمة المرور</span>
              <span className="signin-input-wrap">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                  <rect x="4" y="10" width="16" height="10" rx="2.5" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </span>
            </label>

            {error ? (
              <p className="signin-error" role="alert">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v5M12 16.5v.5" />
                </svg>
                {error}
              </p>
            ) : null}

            <button type="submit" className="signin-submit" disabled={busy}>
              <span>{busy ? "بيسجل الدخول..." : "دخول"}</span>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5" />
                <path d="m11 6-6 6 6 6" />
              </svg>
            </button>
          </form>

          <p className="signin-foot">وصلني · لوحة إدارة الأسطول</p>
        </section>
      </main>

      <style>{`
        .signin-root {
          position: relative;
          min-height: 100vh;
          overflow: hidden;
          background:
            radial-gradient(1200px 700px at 82% -10%, #2a1a10 0%, transparent 60%),
            radial-gradient(900px 600px at 8% 110%, #161d2c 0%, transparent 55%),
            linear-gradient(160deg, #08090c 0%, #0b0e14 45%, #0a0c11 100%);
          color: #eef1f6;
          font-family: "IBM Plex Sans", system-ui, sans-serif;
        }
        .signin-glow {
          position: absolute;
          inset: -20% -10% auto auto;
          width: 720px;
          height: 720px;
          background: radial-gradient(circle, rgba(255, 101, 0, 0.28), transparent 62%);
          filter: blur(10px);
          pointer-events: none;
        }
        .signin-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
          background-size: 64px 64px;
          mask-image: radial-gradient(circle at 50% 40%, #000 30%, transparent 78%);
          pointer-events: none;
        }
        .signin-routes {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          opacity: 0.55;
          pointer-events: none;
        }
        .signin-route-a { animation: signin-dash 26s linear infinite; }
        .signin-route-b { animation: signin-dash 34s linear infinite reverse; }
        @keyframes signin-dash { to { stroke-dashoffset: -520; } }

        .signin-shell {
          position: relative;
          z-index: 1;
          min-height: 100vh;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 460px);
          gap: 72px;
          align-items: center;
          padding: 64px clamp(24px, 7vw, 120px);
        }
        .signin-brand { animation: signin-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .signin-kicker {
          margin: 0 0 18px;
          font-size: 13px;
          letter-spacing: 0.18em;
          color: #ff9a4d;
          text-transform: uppercase;
        }
        .signin-headline {
          margin: 0 0 18px;
          font-size: clamp(30px, 3.4vw, 50px);
          line-height: 1.18;
          font-weight: 700;
          letter-spacing: -0.01em;
          background: linear-gradient(180deg, #ffffff 0%, #c9d2e0 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .signin-lede {
          margin: 0 0 28px;
          max-width: 46ch;
          color: #9aa6b8;
          font-size: 16px;
          line-height: 1.7;
        }
        .signin-points {
          margin: 0;
          padding: 0;
          list-style: none;
          display: grid;
          gap: 12px;
          color: #c3ccda;
          font-size: 14.5px;
        }
        .signin-points li {
          position: relative;
          padding-inline-start: 26px;
        }
        .signin-points li::before {
          content: "";
          position: absolute;
          inset-inline-start: 0;
          top: 7px;
          width: 10px;
          height: 10px;
          border-radius: 999px;
          background: linear-gradient(180deg, #ff8a1f, #ff5a00);
          box-shadow: 0 0 0 4px rgba(255, 101, 0, 0.14);
        }

        .signin-card {
          position: relative;
          padding: 30px 28px 24px;
          border-radius: 26px;
          background: linear-gradient(180deg, rgba(24, 28, 36, 0.92) 0%, rgba(15, 18, 24, 0.94) 100%);
          border: 1px solid rgba(255, 255, 255, 0.09);
          box-shadow:
            0 40px 80px -30px rgba(0, 0, 0, 0.9),
            inset 0 1px 0 rgba(255, 255, 255, 0.07);
          backdrop-filter: blur(18px);
          animation: signin-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
        }
        .signin-card::before {
          content: "";
          position: absolute;
          inset: 0 24px auto;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255, 138, 31, 0.75), transparent);
        }
        .signin-card-head { display: flex; gap: 14px; align-items: flex-start; margin-bottom: 26px; }
        .signin-mark {
          display: grid;
          place-items: center;
          width: 44px;
          height: 44px;
          border-radius: 14px;
          color: #ff8a1f;
          background: linear-gradient(180deg, rgba(255, 101, 0, 0.22), rgba(255, 101, 0, 0.08));
          border: 1px solid rgba(255, 138, 31, 0.35);
          flex: none;
        }
        .signin-title { margin: 0; font-size: 21px; font-weight: 700; }
        .signin-sub { margin: 6px 0 0; font-size: 13.5px; color: #8d99ab; line-height: 1.6; }

        .signin-form { display: grid; gap: 16px; }
        .signin-field { display: grid; gap: 8px; }
        .signin-label { font-size: 12.5px; color: #93a0b3; letter-spacing: 0.02em; }
        .signin-input-wrap {
          direction: rtl;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 14px;
          height: 50px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #7d8899;
          transition: border-color 160ms ease, box-shadow 160ms ease, background 160ms ease;
        }
        .signin-input-wrap:focus-within {
          border-color: rgba(255, 138, 31, 0.75);
          background: rgba(255, 255, 255, 0.06);
          box-shadow: 0 0 0 4px rgba(255, 101, 0, 0.16);
          color: #ff9a4d;
        }
        .signin-input-wrap input {
          direction: ltr;
          text-align: right;
          flex: 1;
          min-width: 0;
          height: 100%;
          background: transparent;
          border: 0;
          outline: none;
          color: #f2f5fa;
          font-size: 15px;
          font-family: inherit;
        }
        .signin-input-wrap input::placeholder { color: #5f6a7b; }

        .signin-error {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0;
          padding: 10px 12px;
          border-radius: 12px;
          font-size: 13.5px;
          color: #ffb3ae;
          background: rgba(214, 69, 69, 0.12);
          border: 1px solid rgba(214, 69, 69, 0.32);
        }

        .signin-submit {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          height: 52px;
          margin-top: 4px;
          border: 0;
          border-radius: 15px;
          font-family: inherit;
          font-size: 16px;
          font-weight: 700;
          color: #fff;
          cursor: pointer;
          background: linear-gradient(180deg, #ff7a12 0%, #ff5a00 100%);
          box-shadow: 0 18px 34px -16px rgba(255, 101, 0, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.35);
          transition: transform 140ms ease, box-shadow 140ms ease, filter 140ms ease;
        }
        .signin-submit:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.04); }
        .signin-submit:active:not(:disabled) { transform: translateY(0); }
        .signin-submit:disabled { cursor: progress; filter: saturate(0.75) brightness(0.92); }

        .signin-foot {
          margin: 22px 0 0;
          text-align: center;
          font-size: 12px;
          letter-spacing: 0.06em;
          color: #5f6a7b;
        }

        @keyframes signin-rise {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .signin-brand, .signin-card { animation: none; }
          .signin-route-a, .signin-route-b { animation: none; }
        }
        @media (max-width: 980px) {
          .signin-shell { grid-template-columns: minmax(0, 1fr); gap: 36px; padding: 48px 22px; }
          .signin-points { display: none; }
        }
      `}</style>
    </div>
  );
}
