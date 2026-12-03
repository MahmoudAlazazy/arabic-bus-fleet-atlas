import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  Bus,
  LayoutDashboard,
  UsersRound,
  Route,
  MapPin,
  Radio,
  UserRound,
  ClipboardList,
  ChartNoAxesCombined,
  Headset,
  Settings,
  ChevronLeft,
  ChevronDown,
  Search,
  Bell,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  LogOut,
  GraduationCap,
  ShieldCheck,
  Menu,
  X,
  TriangleAlert,
  Clock,
  Wrench,
  LifeBuoy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster, toast } from "sonner";
import { BusTrackProvider, useBusTrack } from "./context";
import { ActionDialogs } from "./dialogs";
import { moduleTitles, alerts } from "@/lib/bustrack-data";
import personPhoto from "@/assets/person.jpg";
import sidebarLogo from "@/assets/شعار تتبع الحافلات المدرسية.png";
import { LoginScreen } from "./login";
function Navigation() {
  const path = useLocation().pathname;
  const [fleetOpen, setFleetOpen] = useState(true);
  const [networkOpen, setNetworkOpen] = useState(true);
  const [usersOpen, setUsersOpen] = useState(false);
  const item = (id: string, label: string, Icon: typeof Bus, count?: string) => (
    <Link
      key={id}
      to="/$module"
      params={{ module: id }}
      title={label}
      className={`nav-item ${path === `/${id}` ? "active" : ""}`}
    >
      <Icon />
      <span>{label}</span>
      {count && <span className="nav-count">{count}</span>}
    </Link>
  );
  return (
    <nav className="sidebar-nav">
      <div className="nav-group-title">نظرة عامة</div>
      <Link
        to="/"
        title="لوحة التحكم الرئيسية"
        className={`nav-item ${path === "/" ? "active" : ""}`}
      >
        <LayoutDashboard />
        <span>لوحة التحكم الرئيسية</span>
      </Link>
      <div className="nav-group-title">إدارة النقل</div>
      <div className="flex items-center">
        {item("fleet", "إدارة الأسطول", Bus)}
        <Button
          variant="ghost"
          size="icon"
          className="size-6 mr-auto"
          aria-label="توسيع إدارة الأسطول"
          onClick={() => setFleetOpen((v) => !v)}
        >
          {fleetOpen ? <ChevronDown size={12} /> : <ChevronLeft size={12} />}
        </Button>
      </div>
      {fleetOpen && (
        <div className="nav-children">
          {item("buses", "الحافلات", Bus, "48")}
          {item("drivers", "السائقون", UserRound, "64")}
          {item("assignment", "تعيين السائقين للحافلات", UsersRound)}
        </div>
      )}
      <div className="flex items-center">
        {item("network", "شبكة النقل", Route)}
        <Button
          variant="ghost"
          size="icon"
          className="size-6 mr-auto"
          aria-label="توسيع شبكة النقل"
          onClick={() => setNetworkOpen((v) => !v)}
        >
          {networkOpen ? <ChevronDown size={12} /> : <ChevronLeft size={12} />}
        </Button>
      </div>
      {networkOpen && (
        <div className="nav-children">
          {item("routes", "إدارة الخطوط", Route)}
          {item("stops", "المحطات والمواقف", MapPin)}
        </div>
      )}
      {item("tracking", "التتبع المباشر", Radio)}
      <div className="nav-group-title">الإدارة والعمليات</div>
      <div className="flex items-center">
        {item("users", "إدارة المستخدمين", UsersRound)}
        <Button
          variant="ghost"
          size="icon"
          className="size-6 mr-auto"
          aria-label="توسيع إدارة المستخدمين"
          onClick={() => setUsersOpen((v) => !v)}
        >
          {usersOpen ? <ChevronDown size={12} /> : <ChevronLeft size={12} />}
        </Button>
      </div>
      {usersOpen && (
        <div className="nav-children">
          {item("students", "الطلاب", GraduationCap)}
          {item("staff", "هيئة التدريس والموظفون", UsersRound)}
        </div>
      )}
      {item("operations", "العمليات والرحلات", ClipboardList)}
      {item("reports", "التقارير والتحليلات", ChartNoAxesCombined)}
      <div className="nav-group-title">النظام</div>
      {item("support", "التواصل والدعم", Headset)}
      {item("settings", "الإعدادات والصلاحيات", Settings)}
    </nav>
  );
}
function ShellContent({ children, onLogout }: { children: React.ReactNode; onLogout: () => void }) {
  const { query, setQuery, setAction } = useBusTrack();
  const path = useLocation().pathname;
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [popover, setPopover] = useState<"notifications" | "profile" | null>(null);
  const [unread, setUnread] = useState(true);
  useEffect(() => {
    setMobile(false);
    setPopover(null);
  }, [path]);
  return (
    <div className={`app-shell ${collapsed ? "collapsed" : ""} ${mobile ? "mobile-open" : ""}`}>
      <aside className="sidebar">
        <Link to="/" className="brand text-foreground no-underline">
          <img className="brand-logo" src={sidebarLogo} alt="شعار تتبع الحافلات المدرسية" />
          {false && <div className="brand-copy">
            <div className="brand-word" dir="ltr">
              Bus<span>Track</span>
            </div>
            <div className="brand-subtitle">نظام إدارة النقل الجامعي</div>
          </div>}
        </Link>
        <Navigation />
        <div className="sidebar-bottom">
          <div className="system-status">
            <i className="status-dot" />
            جميع الأنظمة تعمل بكفاءة
            <ShieldCheck className="mr-auto" size={13} />
          </div>
          <Button
            variant="nav"
            className="w-full mt-2 text-[10px]"
            onClick={() => {
              setCollapsed((v) => !v);
              setMobile(false);
            }}
            title="طي القائمة"
          >
            {collapsed ? <PanelRightOpen /> : <PanelRightClose />}
            <span className="collapse-copy">طي القائمة الجانبية</span>
          </Button>
        </div>
      </aside>
      {mobile && <div className="fixed inset-0 z-30 bg-overlay" onClick={() => setMobile(false)} />}
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <span>نظرة عامة</span>
            <ChevronLeft size={12} />
            <strong>{moduleTitles[path.slice(1)] ?? "لوحة التحكم الرئيسية"}</strong>
          </div>
          <div className="top-tools">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label="فتح القائمة"
              onClick={() => setMobile((v) => !v)}
            >
              {mobile ? <X /> : <Menu />}
            </Button>
            <label className="search-field">
              <Search />
              <input
                aria-label="البحث في الأسطول"
                placeholder="ابحث عن حافلة، سائق، خط..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (e.target.value && path !== "/fleet")
                    navigate({ to: "/$module", params: { module: "fleet" } });
                }}
              />
            </label>
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                aria-label="الإشعارات"
                title="الإشعارات"
                onClick={() => {
                  setPopover(popover === "notifications" ? null : "notifications");
                  setUnread(false);
                }}
              >
                <Bell size={18} />
                {unread && <i className="absolute top-2 left-2 size-1.5 rounded-full bg-primary" />}
              </Button>
              {popover === "notifications" && (
                <div className="popover-box">
                  <h3>
                    الإشعارات <span className="text-primary">٣</span>
                  </h3>
                  {alerts.map((a) => (
                    <div
                      key={a.title}
                      className="alert-item"
                      onClick={() => {
                        setPopover(null);
                        navigate({ to: "/$module", params: { module: "notifications" } });
                      }}
                    >
                      <div className="alert-icon">
                        <TriangleAlert />
                      </div>
                      <div>
                        <h3>{a.title}</h3>
                        <p>{a.body}</p>
                        <time>{a.time}</time>
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="link"
                    className="w-full text-xs"
                    onClick={() => {
                      setPopover(null);
                      navigate({ to: "/$module", params: { module: "notifications" } });
                    }}
                  >
                    عرض جميع الإشعارات
                  </Button>
                </div>
              )}
            </div>
            <div className="h-7 w-px bg-border" />
            <div className="relative">
              <Button
                variant="ghost"
                className="profile-button h-auto"
                aria-label="قائمة الحساب"
                onClick={() => setPopover(popover === "profile" ? null : "profile")}
              >
                <img className="avatar" src={personPhoto} alt="محمود العزازي" />
                <div className="profile-copy">
                  <div className="text-[11px] font-semibold">محمود العزازي</div>
                  <div className="text-[9px] text-muted-foreground mt-1">المدير العام</div>
                </div>
                <ChevronDown size={12} className="profile-chevron mr-2" />
              </Button>
              {popover === "profile" && (
                <div
                  className="popover-box !min-w-48"
                  onClick={(event) => {
                    const button = (event.target as HTMLElement).closest("button");
                    if (button?.querySelector(".lucide-log-out")) onLogout();
                  }}
                >
                  <Button
                    variant="nav"
                    className="w-full text-xs"
                    onClick={() => {
                      setPopover(null);
                      navigate({ to: "/$module", params: { module: "profile" } });
                    }}
                  >
                    <UserRound />
                    الملف الشخصي
                  </Button>
                  <Button
                    variant="nav"
                    className="w-full text-xs"
                    onClick={() => {
                      setPopover(null);
                      navigate({ to: "/$module", params: { module: "settings" } });
                    }}
                  >
                    <Settings />
                    إعدادات الحساب
                  </Button>
                  <Button
                    variant="nav"
                    className="w-full text-xs"
                    onClick={() => {
                      setPopover(null);
                      toast.info("أنت تستخدم جلسة العرض التجريبي");
                    }}
                  >
                    <LogOut />
                    تسجيل الخروج
                  </Button>
                </div>
              )}
            </div>
            <Button
              variant="subtle"
              size="icon"
              title="إضافة حافلة"
              aria-label="إضافة حافلة"
              className="hidden xl:inline-flex"
              onClick={() => setAction("bus")}
            >
              <Plus />
            </Button>
          </div>
        </header>
        {children}
        <ActionDialogs />
        <Toaster position="bottom-left" dir="rtl" richColors />
      </div>
    </div>
  );
}
export function BusTrackShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(() => {
    if (typeof window === "undefined") return false;
    const stored = window.localStorage.getItem("bustrack-authenticated") === "true"
      || window.sessionStorage.getItem("bustrack-authenticated") === "true";
    console.info("[BusTrack][auth] initial-read", { stored, path: window.location.pathname });
    return stored;
  });

  useEffect(() => {
    const stored = window.localStorage.getItem("bustrack-authenticated") === "true"
      || window.sessionStorage.getItem("bustrack-authenticated") === "true";
    console.info("[BusTrack][auth] mount-check", { stored, path: window.location.pathname });
    setAuthenticated(stored);
  }, []);

  useEffect(() => {
    console.info("[BusTrack][auth] state-changed", {
      authenticated,
      path: window.location.pathname,
      time: new Date().toISOString(),
    });
  }, [authenticated]);

  return (
    <BusTrackProvider>
      {authenticated ? (
        <ShellContent
          onLogout={() => {
            console.info("[BusTrack][auth] logout");
            window.localStorage.removeItem("bustrack-authenticated");
            window.sessionStorage.removeItem("bustrack-authenticated");
            setAuthenticated(false);
          }}
        >
          {children}
        </ShellContent>
      ) : (
        <LoginScreen
          onLogin={(rememberMe) => {
            console.info("[BusTrack][auth] login:write-storage:start");
            const storage = rememberMe ? window.localStorage : window.sessionStorage;
            const otherStorage = rememberMe ? window.sessionStorage : window.localStorage;
            otherStorage.removeItem("bustrack-authenticated");
            storage.setItem("bustrack-authenticated", "true");
            console.info("[BusTrack][auth] login:write-storage:done", {
              stored: window.localStorage.getItem("bustrack-authenticated"),
            });
            setAuthenticated(true);
            void navigate({ to: "/" });
            console.info("[BusTrack][auth] login:set-state-called");
          }}
        />
      )}
    </BusTrackProvider>
  );
}
