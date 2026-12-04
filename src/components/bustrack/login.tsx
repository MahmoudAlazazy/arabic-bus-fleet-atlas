import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import busPhoto from "@/assets/Bus.jpg";

export function LoginScreen({ onLogin }: { onLogin: (rememberMe: boolean) => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  useEffect(() => {
    // Remove credentials that may have been left in the address bar by an older
    // GET-based version of the form. Passwords must never remain in the URL.
    const url = new URL(window.location.href);
    if (url.searchParams.has("password") || url.searchParams.has("email")) {
      url.searchParams.delete("password");
      url.searchParams.delete("email");
      window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Do not log credentials or authentication state in the browser console.
    // Keep the address bar free of any form fields, including credentials.
    const url = new URL(window.location.href);
    url.searchParams.delete("password");
    url.searchParams.delete("email");
    window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);
    onLogin(rememberMe);
  };

  return (
    <main className="login-screen" dir="rtl">
      <div className="login-glow login-glow-one" />
      <div className="login-glow login-glow-two" />
      <section className="login-card">
        <div className="login-showcase">
          <div className="login-particles" aria-hidden="true">
            {Array.from({ length: 18 }, (_, index) => (
              <i key={index} />
            ))}
          </div>
          <div className="login-grid" aria-hidden="true" />
          <div className="login-orbit login-orbit-one" aria-hidden="true" />
          <div className="login-orbit login-orbit-two" aria-hidden="true" />
          <p className="login-kicker">منظومة النقل الجامعي</p>
          <h1>
            كل رحلة تبدأ
            <br />
            <span>من هنا.</span>
          </h1>
          <p className="login-intro">تابع أسطولك، سائقيك، وخطوطك التشغيلية من مكان واحد.</p>
          <div className="login-route-line">
            <i />
            <i />
            <i />
          </div>
          <div className="login-wave login-wave-one" aria-hidden="true" />
          <div className="login-wave login-wave-two" aria-hidden="true" />
          <div className="login-road">
            <div className="login-road-mark mark-one" />
            <div className="login-road-mark mark-two" />
            <div className="login-bus">
              <img src={busPhoto} alt="أتوبيس BusTrack" />
            </div>
          </div>
          <div className="login-stats">
            <span>
              <strong>48</strong> حافلة متصلة
            </span>
            <span>
              <strong>24/7</strong> متابعة مباشرة
            </span>
          </div>
          <div className="login-live-pill">
            <i /> النظام يعمل الآن
          </div>
        </div>

        <div className="login-form-panel">
          <div className="login-form-heading">
            <p>مرحباً بعودتك</p>
            <h2>تسجيل الدخول</h2>
            <span>أدخل بياناتك للوصول إلى لوحة التحكم</span>
          </div>
          <form onSubmit={submit} className="login-form">
            <label>
              البريد الإلكتروني
              <div className="login-input-wrap">
                <Mail size={17} />
                <input
                  name="email"
                  type="email"
                  placeholder="name@bustrack.edu"
                  required
                  dir="ltr"
                />
              </div>
            </label>
            <label>
              كلمة المرور
              <div className="login-input-wrap">
                <LockKeyhole size={17} />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  required
                  dir="ltr"
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
            <div className="login-options">
              <label className="login-check">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                />{" "}
                تذكرني
              </label>
              <button type="button">نسيت كلمة المرور؟</button>
            </div>
            <button className="login-submit" type="submit">
              دخول إلى المنظومة <ArrowLeft size={18} />
            </button>
          </form>
          <div className="login-secure">
            <ShieldCheck size={16} /> اتصال آمن ومشفّر لحماية بياناتك
          </div>
        </div>
      </section>
      <p className="login-footer">© ٢٠٢٦ BusTrack · إدارة النقل الجامعي بذكاء</p>
    </main>
  );
}
