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
  Inbox,
  Paperclip,
  MoreHorizontal,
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
          id="stops-route-filter"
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
    { name: "محمود العزازي", id: "STU-1001", type: "student", label: "طالب", route: "مدينة نصر" },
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
                id="users-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="البحث عن مستخدم"
                placeholder="اسم المستخدم أو الرقم..."
              />
            </label>
            <select
              id="users-type-filter"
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
            id="operations-day"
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
            <input id="institution-name" name="institutionName" defaultValue="جامعة القاهرة" onChange={() => setSaved(false)} />
          </label>
          <label className="field">
            اللغة
            <select id="interface-language" name="language" defaultValue="ar">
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
                id={`notification-${i}`}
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
  const [activeTicket, setActiveTicket] = useState("BT-1040");
  const [reply, setReply] = useState("");
  const [sentReply, setSentReply] = useState("");
  const [replied, setReplied] = useState(false);
  const [search, setSearch] = useState("");
  const tickets = [
    {
      id: "BT-1040",
      name: "محمود العزازي",
      role: "مشرف النقل · كلية الهندسة",
      subject: "تحديث بيانات الحافلة BUS-019",
      message: "نحتاج إلى تحديث بيانات الحافلة بعد تغيير السائق والموقف التابع لها.",
      time: "١٠:٤٨ ص",
      status: "مفتوح",
      initials: "م ع",
      color: "bg-blue-100 text-blue-700",
    },
    {
      id: "BT-1038",
      name: "سارة محمد",
      role: "مسؤولة تشغيل · المدينة الجامعية",
      subject: "الاستفسار عن تقرير الرحلات",
      message: "هل يمكن إضافة تقرير الرحلات اليومية بصيغة Excel؟",
      time: "٩:٢٢ ص",
      status: "قيد المراجعة",
      initials: "س م",
      color: "bg-rose-100 text-rose-700",
    },
    {
      id: "BT-1031",
      name: "محمود حسن",
      role: "مشرف الأسطول · فرع الجيزة",
      subject: "تحديث بيانات السائق",
      message: "تم تعديل بيانات السائق ولكنها لا تظهر في شاشة التعيين.",
      time: "أمس",
      status: "مغلق",
      initials: "م ح",
      color: "bg-amber-100 text-amber-700",
    },
  ];
  const visibleTickets = tickets.filter((ticket) =>
    `${ticket.name} ${ticket.subject}`.includes(search),
  );
  const ticket = tickets.find((item) => item.id === activeTicket) ?? tickets[0];
  if (!ticket) return null;
  return (
    <div
      className="grid lg:grid-cols-[340px_1fr] gap-0 panel overflow-hidden min-h-[620px]"
      dir="rtl"
    >
      <section className="border-l bg-muted/15">
        <div className="panel-heading flex-wrap gap-3">
          <div className="w-full">
            <div className="relative">
              <Search className="absolute right-3 top-2.5 text-muted-foreground" size={16} />
              <input
                id="support-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-full border bg-background py-2 pr-9 pl-3 text-xs"
                placeholder="البحث في المحادثات"
              />
            </div>
          </div>
          <div>
            <h2>صندوق الدعم الفني</h2>
            <p className="text-xs text-muted-foreground mt-1">
              إدارة طلبات الدعم والرد على المستخدمين
            </p>
          </div>
        </div>
        <div className="p-5 grid gap-3">
          {visibleTickets.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTicket(item.id);
                setReplied(false);
              }}
              className={`text-right border rounded-xl p-4 transition-colors ${activeTicket === item.id ? "border-primary bg-primary/5" : "hover:bg-muted/40"}`}
            >
              <div className="flex items-start gap-3">
                <div className="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                  {item.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-3">
                    <strong className="text-sm truncate">{item.subject}</strong>
                    <span
                      className={`badge shrink-0 ${item.status === "مفتوح" ? "available" : ""}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.name} · {item.role}
                  </p>
                  <p className="text-xs mt-3 line-clamp-1">{item.message}</p>
                  <div className="flex justify-between text-[11px] text-muted-foreground mt-3">
                    <span>
                      {item.id} · {item.time}
                    </span>
                    <span>{item.status}</span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
      <section className="flex h-full min-h-[620px] flex-col min-w-0 bg-background">
        <div className="panel-heading">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
              {ticket.initials}
            </div>
            <div>
              <h2>{ticket.name}</h2>
              <p className="text-xs text-muted-foreground mt-1">{ticket.role} · متصل الآن</p>
            </div>
          </div>
          <span className="badge available">{ticket.status}</span>
        </div>
        <div className="p-5 flex flex-1 flex-col justify-between gap-4 min-h-0">
          <div className="flex gap-3">
            <div className="size-9 rounded-full bg-muted flex items-center justify-center text-xs font-semibold shrink-0">
              {ticket.initials}
            </div>
            <div className="rounded-2xl rounded-tr-sm bg-muted/60 p-4 max-w-2xl">
              <div className="flex justify-between gap-6 text-xs font-semibold">
                <span>{ticket.name}</span>
                <span className="text-muted-foreground font-normal">اليوم، ١٠:٤٨ ص</span>
              </div>
              <p className="text-sm mt-2 leading-6">{ticket.message}</p>
            </div>
          </div>
          {replied && (
            <div className="flex gap-3 flex-row-reverse">
              <div className="size-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold shrink-0">
                أ م
              </div>
              <div className="rounded-2xl rounded-tl-sm bg-primary text-primary-foreground p-4 max-w-2xl">
                <p className="text-sm leading-6">{sentReply}</p>
              </div>
            </div>
          )}
          <form
            className="border-t pt-5 mt-6"
            onSubmit={(e) => {
              e.preventDefault();
              if (!reply.trim()) return;
              setSentReply(reply.trim());
              setReplied(true);
              setReply("");
              toast.success("تم إرسال الرد وتحديث المحادثة");
            }}
          >
            <div className="rounded-2xl border border-primary/15 bg-background shadow-[0_8px_30px_rgba(15,23,42,0.08)] overflow-hidden focus-within:border-primary/40 focus-within:shadow-[0_8px_30px_rgba(37,99,235,0.12)] transition-all">
              <div className="flex items-center gap-2 px-4 pt-2">
                <span className="size-2 rounded-full bg-emerald-500" />
                <span className="text-[11px] font-semibold text-foreground">الرد على الطلب</span>
                <span className="text-[10px] text-muted-foreground mr-auto">متاح الآن</span>
              </div>
              <textarea
                id="support-reply"
                aria-label="اكتب ردك للمستخدم"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                rows={1}
                className="w-full h-11 min-h-0 resize-none border-0 bg-transparent px-4 py-1 text-sm leading-7 outline-none placeholder:text-muted-foreground/60"
                placeholder="اكتب رسالتك هنا..."
              />
              <div className="flex items-center gap-2 border-t border-border/60 bg-muted/20 px-3 py-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-muted-foreground hover:bg-background"
                  aria-label="إرفاق ملف"
                >
                  <Paperclip size={17} />
                </Button>
                <span className="text-[10px] text-muted-foreground">يمكنك إرفاق صورة أو ملف</span>
                <div className="mr-auto flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full px-4"
                    onClick={() => toast.success("تم إغلاق الطلب")}
                  >
                    إغلاق الطلب
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    className="rounded-full px-5 shadow-md shadow-primary/20"
                  >
                    <Send size={15} /> إرسال الرد
                  </Button>
                </div>
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 px-2">
              Enter للإرسال · Shift + Enter لسطر جديد
            </p>
          </form>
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
        <img
          src={adminPhoto.url}
          alt="محمود العزازي"
          className="size-24 rounded-full object-cover"
        />
        <div>
          <h2 className="text-xl font-semibold">محمود العزازي</h2>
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
              <strong>جامعة سوهاج</strong>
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
