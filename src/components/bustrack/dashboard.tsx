import { lazy, Suspense, useMemo, useState } from "react";
import { Link, ClientOnly } from "@tanstack/react-router";
import {
  Bus,
  UsersRound,
  UserRound,
  Route,
  ArrowLeft,
  Plus,
  CalendarDays,
  ChevronLeft,
  ArrowUpRight,
  Clock,
  TriangleAlert,
  Wrench,
  FileText,
  MoreHorizontal,
  Search,
  Filter,
  ArrowDownToLine,
  Check,
  Navigation,
  MapPin,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBusTrack } from "./context";
import {
  initialBuses,
  routes,
  filterBuses,
  fleetMetrics,
  statusLabels,
  alerts,
  activities,
  type BusRecord,
  type BusStatusFilter,
  occupancyLabel,
} from "@/lib/bustrack-data";
import { exportReport } from "./dialogs";
import busPhoto from "@/assets/Bus.jpg";
import personPhoto from "@/assets/person.jpg";
const FleetMap = lazy(() => import("./fleet-map"));
const DashboardCharts = lazy(() => import("./charts"));
export function MapPanel() {
  const { buses, setDetails } = useBusTrack();
  const [expanded, setExpanded] = useState(false);
  return (
    <section className={`panel map-panel ${expanded ? "map-panel-expanded" : ""}`}>
      <div className="panel-heading">
        <div>
          <h2>التتبع المباشر للأسطول</h2>
          <p>مواقع الحافلات وحالة الخطوط في الوقت الفعلي</p>
        </div>
        <div className="panel-tools">
          <span className="live-chip">
            <i className="status-dot" />
            مباشر
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            title={expanded ? "تصغير الخريطة" : "توسيع الخريطة"}
            aria-label={expanded ? "تصغير الخريطة" : "توسيع الخريطة"}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </Button>
          <Button variant="ghost" size="sm" asChild className="h-6 p-0 text-[10px]">
            <Link to="/$module" params={{ module: "tracking" }}>
              عرض الخريطة
              <ArrowLeft size={12} />
            </Link>
          </Button>
        </div>
      </div>
      <ClientOnly fallback={<div className="map-wrap animate-pulse" />}>
        <Suspense fallback={<div className="map-wrap animate-pulse" />}>
          <FleetMap buses={buses} onDetails={setDetails} />
        </Suspense>
      </ClientOnly>
      <div className="map-legend">
        <span>
          <i />
          خط مدينة نصر
        </span>
        <span>
          <i className="blue" />
          خط المهندسين
        </span>
        <span>
          <i className="green" />
          خط الهرم
        </span>
        <span className="updated">
          <Clock size={10} />
          تحديث منذ ٥ ثوانٍ
        </span>
      </div>
    </section>
  );
}
export function FleetTable({
  full = false,
  assignment = false,
}: {
  full?: boolean;
  assignment?: boolean;
}) {
  const { buses, query, setQuery, setDetails, setAction } = useBusTrack();
  const [status, setStatus] = useState<BusStatusFilter>("all");
  const [page, setPage] = useState(1);
  const results = useMemo(() => filterBuses(buses, query, status), [buses, query, status]);
  const displayed = full ? results.slice((page - 1) * 6, page * 6) : results.slice(0, 5);
  return (
    <section className="panel table-panel">
      <div className="panel-heading">
        <div>
          <h2>{assignment ? "تعيين السائقين للحافلات" : "حالة الأسطول التشغيلية"}</h2>
          <p>متابعة الحافلات والسائقين وخطوط النقل</p>
        </div>
        <div className="panel-tools">
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[10px]"
            onClick={() => exportReport(results)}
          >
            <ArrowDownToLine size={12} />
            تصدير
          </Button>
          <Button variant="ghost" size="sm" asChild className="p-0 h-7 text-[10px]">
            <Link to="/$module" params={{ module: "fleet" }}>
              عرض الكل
              <ArrowLeft size={12} />
            </Link>
          </Button>
        </div>
      </div>
      {full && (
        <div className="px-5 pb-4 flex gap-3">
          <label className="search-field flex-1">
            <Search />
            <input
              id="fleet-table-search"
              className="!w-full"
              aria-label="البحث في جدول الحافلات"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="ابحث برقم الحافلة أو اسم السائق..."
            />
          </label>
          <Button size="sm" onClick={() => setAction(assignment ? "assign" : "bus")}>
            <Plus />
            {assignment ? "تعيين سائق" : "إضافة حافلة"}
          </Button>
        </div>
      )}
      <div className="tabs">
        {[
          ["all", "جميع الحافلات", 48],
          ["active", "في الخدمة", 36],
          ["available", "متاحة", 6],
          ["maintenance", "صيانة", 3],
          ["offline", "خارج الخدمة", 3],
        ].map(([value, label, count]) => (
          <Button
            variant="ghost"
            key={value}
            className={`tab rounded-none h-auto ${status === value ? "active" : ""}`}
            onClick={() => {
              setStatus(value as BusStatusFilter);
              setPage(1);
            }}
          >
            {label}
            <span>{count}</span>
          </Button>
        ))}
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>الحافلة</th>
              <th>رقم اللوحة</th>
              <th>السائق</th>
              <th>الخط المعين</th>
              <th>الحالة</th>
              <th>آخر تحديث</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {displayed.map((b) => (
              <tr key={b.id} onClick={() => setDetails(b)}>
                <td>
                  <div className="bus-cell">
                    <div className="vehicle-symbol">
                      <img src={busPhoto} alt={`${b.id} حافلة`} />
                    </div>
                    <div>
                      <strong dir="ltr">{b.id}</strong>
                      <small>{b.passengers}/{b.seats} · {occupancyLabel(b)}</small>
                    </div>
                  </div>
                </td>
                <td>{b.plate}</td>
                <td>
                  <div className="flex items-center gap-2">
                    <img
                      className="avatar !size-6"
                      src={personPhoto}
                      alt={`صورة السائق ${b.driver}`}
                    />
                    {b.driver}
                  </div>
                </td>
                <td>
                  <span className="route-code" dir="ltr">
                    {b.route}
                  </span>
                  {routes.find((r) => r.id === b.route)?.to}
                </td>
                <td>
                  <span className={`badge ${b.status}`}>
                    <i />
                    {statusLabels[b.status]}
                  </span>
                </td>
                <td className="text-muted-foreground text-[10px]">منذ ٥ ثوانٍ</td>
                <td>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-6"
                    aria-label={`تفاصيل ${b.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDetails(b);
                    }}
                  >
                    <MoreHorizontal size={16} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!displayed.length && <div className="empty-state">لا توجد حافلات مطابقة للبحث</div>}
      </div>
      <div className="table-footer">
        <span>
          عرض {displayed.length} من {full ? results.length : 48} حافلة
        </span>
        {full ? (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="size-6"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              aria-label="الصفحة السابقة"
            >
              <ChevronLeft className="rotate-180" />
            </Button>
            <span>{page}</span>
            <Button
              variant="outline"
              size="icon"
              className="size-6"
              disabled={page * 6 >= results.length}
              onClick={() => setPage((p) => p + 1)}
              aria-label="الصفحة التالية"
            >
              <ChevronLeft />
            </Button>
          </div>
        ) : (
          <span className="flex gap-1 items-center">
            <i className="status-dot" />
            يتم التحديث تلقائيًا
          </span>
        )}
      </div>
    </section>
  );
}
export function AlertsPanel() {
  const { buses, setDetails } = useBusTrack();
  return (
    <section className="panel alerts-panel">
      <div className="panel-heading">
        <h2>تنبيهات تحتاج اهتمامك</h2>
        <span className="bg-warning-soft text-warning text-[10px] px-2 py-0.5 rounded">٣</span>
      </div>
      <div className="alert-list">
        {alerts.map((a) => (
          <div
            className="alert-item"
            key={a.title}
            onClick={() => setDetails(buses.find((b) => b.id === a.bus) ?? null)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") setDetails(buses.find((b) => b.id === a.bus) ?? null);
            }}
          >
            <div className={`alert-icon ${a.type === "info" ? "info" : ""}`}>
              {a.type === "info" ? (
                <FileText />
              ) : a.title.includes("صيانة") ? (
                <Wrench />
              ) : (
                <Clock />
              )}
            </div>
            <div>
              <h3>{a.title}</h3>
              <p>{a.body}</p>
              <time>{a.time}</time>
            </div>
          </div>
        ))}
      </div>
      <div className="alert-footer">
        <Button variant="link" asChild className="h-5 text-[10px]">
          <Link to="/$module" params={{ module: "notifications" }}>
            عرض جميع التنبيهات
            <ArrowLeft size={12} />
          </Link>
        </Button>
      </div>
    </section>
  );
}
export function RoutesPanel({ full = false }: { full?: boolean }) {
  const [selected, setSelected] = useState<string | null>(null);
  const { routes } = useBusTrack();
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>خطوط النقل</h2>
        <Button variant="ghost" asChild className="h-5 p-0 text-[10px]">
          <Link to="/$module" params={{ module: "routes" }}>
            جميع الخطوط
            <ArrowLeft size={12} />
          </Link>
        </Button>
      </div>
      <div className="route-list">
        {routes.map((r) => (
          <div
            className="route-row"
            key={r.id}
            role="button"
            tabIndex={0}
            onClick={() => setSelected(selected === r.id ? null : r.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter") setSelected(selected === r.id ? null : r.id);
            }}
          >
            <div className="route-row-title">
              <span>
                <span dir="ltr" className="route-code">
                  {r.id}
                </span>
                {r.name}
              </span>
              <span className="badge">
                <i />
                نشط
              </span>
            </div>
            <div
              className={`route-progress ${r.color === "blue" ? "text-info" : r.color === "green" ? "text-success" : ""}`}
            >
              {r.stops.map((s, i) => (
                <div className="contents" key={s}>
                  <i title={s} />
                  {i < r.stops.length - 1 && <b />}
                </div>
              ))}
            </div>
            <div className="route-meta">
              <span>
                {r.stops.length} محطات · {r.buses} حافلات
              </span>
              <span>{r.duration} دقيقة</span>
            </div>
            {(full || selected === r.id) && (
              <div className="mt-4 border-t pt-3">
                <div className="flex flex-wrap gap-2">
                  {r.stops.map((s, i) => (
                    <span
                      key={s}
                      className="flex gap-1 items-center text-[11px] text-muted-foreground"
                    >
                      <MapPin size={12} className="text-primary" />
                      {s}
                      {i < r.stops.length - 1 && <ChevronLeft size={10} />}
                    </span>
                  ))}
                </div>
                <p className="text-[10px] text-success mt-3">
                  {r.active} حافلات نشطة من {r.buses} حافلات معينة
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
export function ActivityPanel() {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>آخر النشاطات</h2>
        <Button variant="ghost" asChild className="p-0 h-5 text-[10px]">
          <Link to="/$module" params={{ module: "operations" }}>
            عرض الكل
            <ArrowLeft size={12} />
          </Link>
        </Button>
      </div>
      <div className="activity-list">
        {activities.map((a) => (
          <div className="activity" key={a.title}>
            <div className="activity-symbol">
              {a.kind === "departure" ? (
                <Navigation />
              ) : a.kind === "arrival" ? (
                <MapPin />
              ) : a.kind === "assignment" ? (
                <UserRound />
              ) : (
                <Check />
              )}
            </div>
            <div>
              <p>{a.title}</p>
              <time>{a.time}</time>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Dashboard() {
  const { setAction, buses } = useBusTrack();
  const extra = buses.length - initialBuses.length;
  const kpis = [
    {
      label: "إجمالي الحافلات",
      value: fleetMetrics.totalBuses + extra,
      icon: Bus,
      module: "fleet",
      note: "حافلتان جديدتان هذا الشهر",
      trend: "+4.3%",
      featured: true,
    },
    {
      label: "الحافلات النشطة",
      value: 36,
      icon: Bus,
      module: "tracking",
      note: "٧٥٪ من إجمالي الأسطول",
      trend: "+8.2%",
      featured: true,
    },
    {
      label: "إجمالي السائقين",
      value: 64,
      icon: UsersRound,
      module: "drivers",
      note: "٤ سائقين جدد هذا الشهر",
      trend: "+6.7%",
    },
    {
      label: "السائقون المتاحون",
      value: 42,
      icon: UserRound,
      module: "drivers",
      note: "جاهزون للانطلاق",
      trend: "+5.0%",
    },
    {
      label: "إجمالي الركاب",
      value: 12480,
      icon: UsersRound,
      module: "users",
      note: "مقارنة بالشهر الماضي",
      trend: "+12.8%",
    },
    {
      label: "إجمالي الخطوط",
      value: 14,
      icon: Route,
      module: "routes",
      note: "تغطي جميع مناطق الجامعة",
      trend: "+2",
    },
    {
      label: "الرحلات اليومية",
      value: 245,
      icon: Navigation,
      module: "operations",
      note: "مقارنة بالأمس",
      trend: "+9.4%",
    },
    {
      label: "حافلات خارج الخدمة",
      value: 3,
      icon: Wrench,
      module: "fleet",
      note: "تحت المتابعة الفنية",
      trend: "",
      warning: true,
    },
  ];
  return (
    <main className="page-content">
      <div className="welcome">
        <div>
          <div className="eyebrow">
            <span>لوحة التحكم الرئيسية</span>
            <ChevronLeft size={11} />
            <span>نظرة عامة</span>
          </div>
          <h1>
            صباح الخير، محمود العزازي <span className="text-primary">.</span>
          </h1>
          <p>كل شيء تحت السيطرة. إليك نظرة على منظومة النقل الجامعي اليوم.</p>
        </div>
        <div className="welcome-actions">
          <div className="date-select">
            <CalendarDays size={14} />
            <span>الخميس، ٣ ديسمبر ٢٠٢٦</span>
            <ChevronDownIcon />
          </div>
          <div className="action-row">
            <Button
              variant="ghost"
              size="icon"
              title="إضافة سائق"
              aria-label="إضافة سائق"
              className="secondary-action"
              onClick={() => setAction("driver")}
            >
              <UserRound />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="تعيين سائق"
              aria-label="تعيين سائق"
              className="secondary-action"
              onClick={() => setAction("assign")}
            >
              <UsersRound />
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="secondary-action text-[11px] h-9"
              onClick={() => setAction("report")}
            >
              <FileText />
              إنشاء تقرير
            </Button>
            <Button size="sm" className="text-[11px] h-9" onClick={() => setAction("bus")}>
              <Plus />
              إضافة حافلة جديدة
            </Button>
          </div>
        </div>
      </div>
      <div className="kpi-grid">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
          <Link
            key={k.label}
            to="/$module"
            params={{ module: k.module }}
            className={`kpi ${k.featured ? "featured" : ""}`}
          >
            <div className="kpi-title">
              <span>{k.label}</span>
              <div className={`kpi-icon ${k.warning ? "!bg-warning-soft !text-warning" : ""}`}>
                <Icon />
              </div>
            </div>
            <div className="kpi-value">{k.value.toLocaleString("en-US")}</div>
            <div className="kpi-bottom">
              <span>
                {k.trend ? (
                  <span className="trend">
                    <ArrowUpRight size={10} />
                    <b dir="ltr">{k.trend}</b>
                    <span className="text-muted-foreground font-normal mr-1">{k.note}</span>
                  </span>
                ) : (
                  <span className="text-warning">{k.note}</span>
                )}
              </span>
              {k.featured && (
                <svg className="sparkline" viewBox="0 0 62 22">
                  <path d="M1 19L8 14L15 16L22 9L29 12L36 7L43 10L50 4L61 2" />
                </svg>
              )}
            </div>
          </Link>
          );
        })}
      </div>
      <div className="dashboard-middle">
        <MapPanel />
        <AlertsPanel />
      </div>
      <Suspense
        fallback={
          <div className="dashboard-lower" aria-hidden="true">
            <div className="panel chart-box animate-pulse" />
            <div className="panel chart-box animate-pulse" />
          </div>
        }
      >
        <DashboardCharts />
      </Suspense>
      <FleetTable />
      <div className="bottom-grid">
        <RoutesPanel />
        <ActivityPanel />
        <section className="panel fleet-feature">
          <img
            src={busPhoto}
            alt="أسطول حافلات النقل الجامعي"
            loading="lazy"
            decoding="async"
            width="640"
            height="360"
          />
          <div className="fleet-feature-content">
            <span className="text-[9px] text-primary">أسطولنا، مسؤوليتنا</span>
            <h3>رحلات آمنة. كل يوم.</h3>
            <p>متابعة دقيقة وصيانة مستمرة لضمان تجربة نقل جامعية موثوقة.</p>
            <Button variant="link" asChild className="h-6 p-0 mt-3 text-[10px]">
              <Link to="/$module" params={{ module: "fleet" }}>
                إدارة الأسطول
                <ArrowLeft size={12} />
              </Link>
            </Button>
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
}
function ChevronDownIcon() {
  return <ChevronLeft size={12} className="-rotate-90" />;
}
export function Footer() {
  return (
    <footer className="page-footer">
      <span>© ٢٠٢٦ BusTrack. جميع الحقوق محفوظة.</span>
    </footer>
  );
}
