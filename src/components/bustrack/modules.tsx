import { useState } from "react";
import {
  Plus,
  UserRound,
  Download,
  MapPin,
  Check,
  Send,
  ShieldCheck,
  Bus,
  CalendarDays,
  ArrowLeft,
  Route,
  Clock,
  Search,
  Phone,
  Mail,
  GraduationCap,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useBusTrack } from "./context";
import { FleetTable, MapPanel, RoutesPanel, ActivityPanel, AlertsPanel, Footer } from "./dashboard";
import { TripChart, UtilizationChart, PassengerChart } from "./charts";
import { moduleTitles, routes, activities } from "@/lib/bustrack-data";
import { exportReport } from "./dialogs";
import adminPhoto from "@/assets/administrator-portrait.asset.json";
import personPhoto from "@/assets/person.jpg";
function Drivers() {
  const { driverNames, buses, setAction, query } = useBusTrack();
  const [driver, setDriver] = useState<string | null>(null);
  return (
    <>
      <div className="module-grid">
        {driverNames
          .filter((d) => d.includes(query))
          .map((d, i) => (
            <section key={d} className="panel driver-card">
              <img className="avatar" src={personPhoto} alt={`صورة السائق ${d}`} />
              <h3>{d}</h3>
              <p dir="ltr">DRV-{String(i + 1).padStart(3, "0")}</p>
              <span className={`badge ${i > 2 ? "available" : ""}`}>
                <i />
                {i > 2 ? "متاح" : "على الطريق"}
              </span>
              <div className="detail-grid text-right">
                <div>
                  <span>الحافلة المعينة</span>
                  <strong dir="ltr">{buses.find((b) => b.driver === d)?.id ?? "غير معين"}</strong>
                </div>
                <div>
                  <span>التقييم</span>
                  <strong>4.9 / 5</strong>
                </div>
              </div>
              <div className="flex justify-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setDriver(d)}>
                  <UserRound />
                  عرض الملف
                </Button>
                <Button variant="subtle" size="sm" onClick={() => setAction("assign")}>
                  تعيين حافلة
                </Button>
              </div>
            </section>
          ))}
      </div>
      <Dialog
        open={!!driver}
        onOpenChange={(open) => {
          if (!open) setDriver(null);
        }}
      >
        <DialogContent dir="rtl">
          <DialogTitle className="text-right mt-2">ملف السائق · {driver}</DialogTitle>
          <DialogDescription className="text-right">بيانات السائق ومتابعة أدائه</DialogDescription>
          <div className="detail-grid">
            <div>
              <span>الاسم الكامل</span>
              <strong>{driver}</strong>
            </div>
            <div>
              <span>الهاتف</span>
              <strong dir="ltr">010 1234 5678</strong>
            </div>
            <div>
              <span>رخصة القيادة</span>
              <strong>سارية حتى ديسمبر ٢٠٢٧</strong>
            </div>
            <div>
              <span>الرحلات المكتملة</span>
              <strong>١٢٤ رحلة</strong>
            </div>
            <div>
              <span>الحافلة المعينة</span>
              <strong>{buses.find((b) => b.driver === driver)?.id ?? "غير معين"}</strong>
            </div>
            <div>
              <span>معدل الالتزام</span>
              <strong>٩٨٪</strong>
            </div>
          </div>
          <Button
            onClick={() => {
              setDriver(null);
              setAction("assign");
            }}
          >
            تعيين حافلة
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
function Stops() {
  const [route, setRoute] = useState("all");
  const { routes } = useBusTrack();
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>محطات شبكة النقل الجامعي</h2>
        <select
          aria-label="تصفية المحطات حسب الخط"
          className="bg-background border rounded-md p-2 text-xs"
          value={route}
          onChange={(e) => setRoute(e.target.value)}
        >
          <option value="all">جميع الخطوط</option>
          {routes.map((r) => (
            <option value={r.id} key={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>المحطة</th>
              <th>الخط</th>
              <th>الترتيب</th>
              <th>نوع المحطة</th>
              <th>الحالة</th>
            </tr>
          </thead>
          <tbody>
            {routes
              .filter((r) => route === "all" || r.id === route)
              .flatMap((r) =>
                r.stops.map((s, i) => (
                  <tr key={`${r.id}-${s}`}>
                    <td>
                      <span className="flex items-center gap-2">
                        <MapPin size={15} className="text-primary" />
                        {s}
                      </span>
                    </td>
                    <td>{r.name}</td>
                    <td>{i + 1}</td>
                    <td>
                      {i === 0
                        ? "نقطة الانطلاق"
                        : i === r.stops.length - 1
                          ? "نقطة الوصول"
                          : "محطة ثابتة"}
                    </td>
                    <td>
                      <span className="badge">
                        <i />
                        نشطة
                      </span>
                    </td>
                  </tr>
                )),
              )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function Users({ module }: { module: string }) {
  const [filter, setFilter] = useState(
    module === "students" ? "student" : module === "staff" ? "staff" : "all",
  );
  const [search, setSearch] = useState("");
  const [person, setPerson] = useState<string | null>(null);
  const records = [
    { name: "سارة أحمد", id: "STU-1001", type: "student", label: "طالب", route: "مدينة نصر" },
    { name: "محمد عبد الله", id: "STU-1002", type: "student", label: "طالب", route: "الهرم" },
    { name: "نور مصطفى", id: "STU-1003", type: "student", label: "طالب", route: "المهندسين" },
    {
      name: "د. منى إبراهيم",
      id: "FAC-201",
      type: "staff",
      label: "هيئة التدريس",
      route: "مدينة نصر",
    },
    {
      name: "د. خالد حسن",
      id: "FAC-202",
      type: "staff",
      label: "هيئة التدريس",
      route: "المهندسين",
    },
    { name: "علي محمود", id: "EMP-301", type: "staff", label: "موظف", route: "الهرم" },
  ];
  return (
    <>
      <section className="panel">
        <div className="panel-heading">
          <h2>{moduleTitles[module]}</h2>
          <div className="flex gap-3">
            <label className="search-field">
              <Search />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="البحث عن مستخدم"
                placeholder="اسم المستخدم أو الرقم..."
              />
            </label>
            <select
              aria-label="نوع المستخدم"
              className="bg-background rounded-md border px-3 text-xs"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">جميع المستخدمين</option>
              <option value="student">الطلاب</option>
              <option value="staff">هيئة التدريس والموظفون</option>
            </select>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>الرقم الجامعي</th>
                <th>الفئة</th>
                <th>خط النقل</th>
                <th>الاشتراك</th>
              </tr>
            </thead>
            <tbody>
              {records
                .filter(
                  (r) =>
                    (filter === "all" || r.type === filter) &&
                    [r.name, r.id].some((v) => v.toLowerCase().includes(search.toLowerCase())),
                )
                .map((r) => (
                  <tr key={r.id} onClick={() => setPerson(r.name)}>
                    <td>
                      <div className="bus-cell">
                        <img className="avatar" src={personPhoto} alt={`صورة المستخدم ${r.name}`} />
                        {r.name}
                      </div>
                    </td>
                    <td dir="ltr" className="text-right">
                      {r.id}
                    </td>
                    <td>{r.label}</td>
                    <td>{r.route}</td>
                    <td>
                      <span className="badge">
                        <i />
                        فعال
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
      <Dialog
        open={!!person}
        onOpenChange={(open) => {
          if (!open) setPerson(null);
        }}
      >
        <DialogContent dir="rtl">
          <DialogTitle className="text-right mt-2">{person}</DialogTitle>
          <DialogDescription className="text-right">
            الاشتراك الجامعي وبيانات النقل
          </DialogDescription>
          <div className="detail-grid">
            <div>
              <span>الحالة</span>
              <strong>اشتراك فعال</strong>
            </div>
            <div>
              <span>خط النقل الثابت</span>
              <strong>{records.find((r) => r.name === person)?.route}</strong>
            </div>
            <div>
              <span>الرقم الجامعي</span>
              <strong>{records.find((r) => r.name === person)?.id}</strong>
            </div>
            <div>
              <span>الصلاحية</span>
              <strong>العام الجامعي ٢٠٢٦ / ٢٠٢٧</strong>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
function Operations() {
  const [day, setDay] = useState("today");
  return (
    <>
      <section className="panel mb-5">
        <div className="panel-heading">
          <div>
            <h2>جدول الرحلات الثابتة</h2>
            <p>{day === "today" ? "الخميس، ٣ ديسمبر ٢٠٢٦" : "الجمعة، ٤ ديسمبر ٢٠٢٦"}</p>
          </div>
          <select
            value={day}
            onChange={(e) => setDay(e.target.value)}
            aria-label="يوم الرحلات"
            className="bg-background border rounded-md p-2 text-xs"
          >
            <option value="today">اليوم</option>
            <option value="tomorrow">غدًا</option>
          </select>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الرحلة</th>
                <th>الحافلة</th>
                <th>الخط</th>
                <th>المغادرة</th>
                <th>الوصول المتوقع</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {routes.map((r, i) => (
                <tr key={r.id}>
                  <td dir="ltr" className="text-right">
                    TRP-{day === "today" ? "245" : "246"}-{i + 1}
                  </td>
                  <td dir="ltr" className="text-right">
                    {["BUS-024", "BUS-012", "BUS-008"][i]}
                  </td>
                  <td>{r.name}</td>
                  <td>{day === "today" ? "٠٨:٠٠" : "٠٧:٣٠"} صباحًا</td>
                  <td>
                    {r.duration === 45 ? "٠٨:٤٥" : r.duration === 35 ? "٠٨:٣٥" : "٠٨:٤٠"} صباحًا
                  </td>
                  <td>
                    <span className={`badge ${day === "tomorrow" ? "available" : ""}`}>
                      <i />
                      {day === "today" ? "قيد التنفيذ" : "مجدولة"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <ActivityPanel />
    </>
  );
}
function Settings() {
  const [saved, setSaved] = useState(false);
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>إعدادات المنظومة</h2>
          <p>التفضيلات والتنبيهات والصلاحيات الإدارية</p>
        </div>
        <ShieldCheck size={20} className="text-primary" />
      </div>
      <form
        className="p-5 grid gap-6 max-w-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
          toast.success("تم حفظ إعدادات جلسة العرض");
        }}
      >
        <div className="grid grid-cols-2 gap-4">
          <label className="field">
            اسم المؤسسة
            <input defaultValue="جامعة القاهرة" onChange={() => setSaved(false)} />
          </label>
          <label className="field">
            اللغة
            <select defaultValue="ar">
              <option value="ar">العربية</option>
            </select>
          </label>
        </div>
        <div className="border-y py-5">
          <h3 className="font-medium mb-4">تفضيلات التنبيهات</h3>
          {[
            "تنبيهات التأخير على الخطوط",
            "تذكير بمواعيد الصيانة",
            "تنبيهات انتهاء وثائق السائقين",
            "ملخص يومي بالبريد الإلكتروني",
          ].map((s, i) => (
            <label key={s} className="flex justify-between gap-5 items-center py-3 text-xs">
              {s}
              <input
                type="checkbox"
                defaultChecked={i !== 3}
                onChange={() => setSaved(false)}
                className="size-4 accent-primary"
              />
            </label>
          ))}
        </div>
        <div>
          <h3 className="font-medium mb-3">صلاحيات حسابك</h3>
          <div className="flex gap-3 flex-wrap">
            <span className="badge">
              <ShieldCheck size={12} />
              المدير العام
            </span>
            <span className="badge available">إدارة الأسطول</span>
            <span className="badge available">التقارير</span>
            <span className="badge available">إدارة المستخدمين</span>
          </div>
        </div>
        <Button type="submit" className="justify-self-start">
          <Check />
          {saved ? "تم حفظ التغييرات" : "حفظ التغييرات"}
        </Button>
      </form>
    </section>
  );
}
function Support() {
  const [sent, setSent] = useState(false);
  return (
    <div className="dashboard-lower">
      <section className="panel">
        <div className="panel-heading">
          <h2>تواصل مع فريق الدعم</h2>
        </div>
        {sent ? (
          <div className="p-12 text-center">
            <Check size={40} className="text-success mx-auto mb-5" />
            <h3 className="font-semibold">تم تسجيل طلب الدعم</h3>
            <p className="text-muted-foreground text-xs mt-2">رقم الطلب: BT-2026-1042</p>
            <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
              طلب جديد
            </Button>
          </div>
        ) : (
          <form
            className="p-5 grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
              toast.success("تم تسجيل طلب الدعم في جلسة العرض");
            }}
          >
            <label className="field">
              الموضوع
              <input required placeholder="عنوان الطلب" />
            </label>
            <label className="field">
              الفئة
              <select>
                <option>مشكلة تشغيلية</option>
                <option>مشكلة تقنية</option>
                <option>استفسار عام</option>
              </select>
            </label>
            <label className="field">
              تفاصيل الطلب
              <textarea required rows={5} placeholder="اكتب تفاصيل طلبك..." />
            </label>
            <Button type="submit">
              <Send />
              إرسال الطلب
            </Button>
          </form>
        )}
      </section>
      <section className="panel">
        <div className="panel-heading">
          <h2>طلبات الدعم الأخيرة</h2>
        </div>
        <div className="p-5 space-y-5">
          {[
            ["BT-1040", "تحديث بيانات الحافلة BUS-019", "تم الحل"],
            ["BT-1038", "استفسار عن تقرير الرحلات", "قيد المراجعة"],
            ["BT-1031", "تحديث بيانات السائق", "تم الحل"],
          ].map(([id, title, status]) => (
            <div key={id} className="border-b pb-5">
              <div className="flex justify-between">
                <strong className="text-xs">{title}</strong>
                <span className="badge">{status}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">{id} · ٢ ديسمبر ٢٠٢٦</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
function Profile() {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>الملف الشخصي</h2>
      </div>
      <div className="p-6 flex items-start gap-6">
        <img src={adminPhoto.url} alt="أحمد محمود" className="size-24 rounded-full object-cover" />
        <div>
          <h2 className="text-xl font-semibold">أحمد محمود</h2>
          <span className="badge mt-3">
            <ShieldCheck size={13} />
            المدير العام
          </span>
          <div className="detail-grid">
            <div>
              <span>البريد الإلكتروني</span>
              <strong dir="ltr">admin@bustrack.edu</strong>
            </div>
            <div>
              <span>المؤسسة</span>
              <strong>جامعة القاهرة</strong>
            </div>
          </div>
          <Button variant="outline" asChild>
            <Link to="/$module" params={{ module: "settings" }}>
              إعدادات الحساب
              <ArrowLeft />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
export function ModulePage({ module }: { module: string }) {
  const { setAction, buses } = useBusTrack();
  const title = moduleTitles[module] ?? "لوحة التحكم";
  const fleet = ["fleet", "buses", "assignment"].includes(module);
  const users = ["users", "students", "staff"].includes(module);
  return (
    <main className="page-content">
      <div className="welcome">
        <div>
          <div className="eyebrow">
            <Link to="/" className="text-muted-foreground no-underline">
              لوحة التحكم الرئيسية
            </Link>
            <ArrowLeft size={11} />
            <span>{title}</span>
          </div>
          <h1>{title}</h1>
          <p>
            {module === "tracking"
              ? "متابعة مواقع الأسطول وخطوط النقل الجامعي الثابتة."
              : module === "reports"
                ? "مؤشرات الأداء والتقارير التشغيلية لمنظومة النقل."
                : "إدارة ومتابعة منظومة النقل الجامعي."}
          </p>
        </div>
        <div className="action-row">
          {fleet && (
            <Button onClick={() => setAction(module === "assignment" ? "assign" : "bus")}>
              <Plus />
              {module === "assignment" ? "تعيين سائق" : "إضافة حافلة جديدة"}
            </Button>
          )}
          {module === "routes" && (
            <Button onClick={() => setAction("route")}>
              <Plus />
              إضافة خط
            </Button>
          )}
          {module === "stops" && (
            <Button onClick={() => setAction("stop")}>
              <Plus />
              إضافة محطة
            </Button>
          )}
          {module === "drivers" && (
            <Button onClick={() => setAction("driver")}>
              <Plus />
              إضافة سائق
            </Button>
          )}
          {module === "reports" && (
            <>
              <Button variant="outline" onClick={() => exportReport(buses)}>
                <Download />
                تصدير الأسطول
              </Button>
              <Button onClick={() => setAction("report")}>
                <Plus />
                إنشاء تقرير
              </Button>
            </>
          )}
        </div>
      </div>
      {fleet ? (
        <FleetTable full assignment={module === "assignment"} />
      ) : module === "drivers" ? (
        <Drivers />
      ) : module === "tracking" ? (
        <>
          <MapPanel />
          <div className="mt-5">
            <FleetTable />
          </div>
        </>
      ) : module === "routes" ? (
        <RoutesPanel full />
      ) : module === "network" ? (
        <>
          <MapPanel />
          <div className="mt-5">
            <RoutesPanel full />
          </div>
        </>
      ) : module === "stops" ? (
        <Stops />
      ) : users ? (
        <Users module={module} />
      ) : module === "reports" ? (
        <>
          <div className="dashboard-lower">
            <TripChart />
            <UtilizationChart />
          </div>
          <PassengerChart />
          <div className="mt-5">
            <RoutesPanel full />
          </div>
        </>
      ) : module === "operations" ? (
        <Operations />
      ) : module === "notifications" ? (
        <>
          <AlertsPanel />
          <div className="mt-5">
            <ActivityPanel />
          </div>
        </>
      ) : module === "support" ? (
        <Support />
      ) : module === "profile" ? (
        <Profile />
      ) : (
        <Settings />
      )}
      <Footer />
    </main>
  );
}
