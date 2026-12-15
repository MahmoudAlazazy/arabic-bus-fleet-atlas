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
import { moduleTitles, sinceLabel, timeLabel, dateLabel, statusLabels } from "@/lib/bustrack-data";
import {
  deleteStation,
  loadThreadMessages,
  sendThreadMessage,
  setUserSuspended,
  updateStation,
  type ApiThreadMessage,
} from "@/lib/fleet-api";
import { exportReport } from "./dialogs";
import personPhoto from "@/assets/person.jpg";
function Drivers() {
  const { drivers, buses, setAction, query } = useBusTrack();
  const [driver, setDriver] = useState<string | null>(null);
  const selected = drivers.find((d) => d.id === driver) ?? null;
  return (
    <>
      <div className="module-grid">
        {drivers
          .filter((d) => d.name.includes(query) || d.phone.includes(query))
          .map((d) => (
            <section key={d.id} className="panel driver-card">
              <img className="avatar" src={personPhoto} alt={`صورة السائق ${d.name}`} />
              <h3>{d.name}</h3>
              <p dir="ltr">{d.phone || d.email || "—"}</p>
              <span className={`badge ${d.online ? "available" : ""}`}>
                <i />
                {d.online ? "متاح" : "غير متصل"}
              </span>
              <div className="detail-grid text-right">
                <div>
                  <span>الحافلة المعينة</span>
                  <strong dir="ltr">
                    {d.vehicle || buses.find((b) => b.driverId === d.id)?.code || "غير معين"}
                  </strong>
                </div>
                <div>
                  <span>التقييم</span>
                  <strong>{d.rating ? `${d.rating} / 5` : "—"}</strong>
                </div>
              </div>
              <div className="flex justify-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setDriver(d.id)}>
                  <UserRound />
                  عرض الملف
                </Button>
                <Button variant="subtle" size="sm" onClick={() => setAction("assign")}>
                  تعيين حافلة
                </Button>
              </div>
            </section>
          ))}
        {!drivers.length && <div className="empty-state">لا يوجد سائقون مسجلون على السيرفر</div>}
      </div>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setDriver(null);
        }}
      >
        <DialogContent dir="rtl">
          <DialogTitle className="text-right mt-2">ملف السائق · {selected?.name}</DialogTitle>
          <DialogDescription className="text-right">بيانات السائق ومتابعة أدائه</DialogDescription>
          {selected && (
            <div className="detail-grid">
              <div>
                <span>الاسم الكامل</span>
                <strong>{selected.name}</strong>
              </div>
              <div>
                <span>الهاتف</span>
                <strong dir="ltr">{selected.phone || "—"}</strong>
              </div>
              <div>
                <span>البريد الإلكتروني</span>
                <strong dir="ltr">{selected.email || "—"}</strong>
              </div>
              <div>
                <span>الرحلات المكتملة</span>
                <strong>{selected.trips}</strong>
              </div>
              <div>
                <span>الحافلة المعينة</span>
                <strong>
                  {selected.vehicle ||
                    buses.find((b) => b.driverId === selected.id)?.code ||
                    "غير معين"}
                </strong>
              </div>
              <div>
                <span>حالة طلب الانضمام</span>
                <strong>
                  {selected.applicationStatus === "approved"
                    ? "مقبول"
                    : selected.applicationStatus === "pending"
                      ? "قيد المراجعة"
                      : selected.applicationStatus === "rejected"
                        ? "مرفوض"
                        : "لم يتقدم بطلب"}
                </strong>
              </div>
            </div>
          )}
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
  const { routes, reload } = useBusTrack();
  const [station, setStation] = useState<{
    id: string;
    name: string;
    sequence: number;
    lat: number;
    lng: number;
    routeName: string;
  } | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const rows = routes
    .filter((r) => route === "all" || r.id === route)
    .flatMap((r) =>
      r.points.map((point, i) => ({
        id: point.id,
        name: point.name,
        sequence: i + 1,
        lat: point.lat,
        lng: point.lng,
        routeId: r.id,
        routeName: r.name,
        isActive: r.isActive,
        last: i === r.points.length - 1,
        first: i === 0,
      })),
    );
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!station) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const sequence = Number(data.get("position")) || station.sequence;
    setBusy(true);
    try {
      await updateStation(station.id, {
        ...(name ? { name } : {}),
        ...(sequence > 0 ? { sequence } : {}),
      });
      toast.success("تم حفظ المحطة");
      setEditing(false);
      setStation(null);
      reload();
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : "مش قادر أعدّل المحطة");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!station) return;
    setBusy(true);
    try {
      await deleteStation(station.id);
      toast.success("تم حذف المحطة");
      setConfirming(false);
      setStation(null);
      reload();
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : "مش قادر أحذف المحطة");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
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
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} onClick={() => setStation(row)}>
                  <td>
                    <span className="flex items-center gap-2">
                      <MapPin size={15} className="text-primary" />
                      {row.name}
                    </span>
                  </td>
                  <td>{row.routeName}</td>
                  <td>{row.sequence}</td>
                  <td>
                    {row.first ? "نقطة الانطلاق" : row.last ? "نقطة الوصول" : "محطة ثابتة"}
                  </td>
                  <td>
                    <span className={`badge ${row.isActive ? "" : "offline"}`}>
                      <i />
                      {row.isActive ? "نشطة" : "موقوفة"}
                    </span>
                  </td>
                  <td>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-6"
                      aria-label={`تفاصيل المحطة ${row.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setStation(row);
                      }}
                    >
                      <MoreHorizontal size={16} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <div className="empty-state">لا توجد محطات على السيرفر بعد</div>}
        </div>
      </section>
      <Dialog
        open={!!station}
        onOpenChange={(open) => {
          if (!open) {
            setStation(null);
            setEditing(false);
            setConfirming(false);
          }
        }}
      >
        <DialogContent dir="rtl">
          <DialogTitle className="text-right mt-2 flex items-center gap-2">
            <MapPin className="text-primary" />
            محطة {station?.name}
          </DialogTitle>
          <DialogDescription className="text-right">الخط والترتيب على السيرفر</DialogDescription>
          {station && (
            <>
              <div className="detail-grid">
                <div>
                  <span>الخط</span>
                  <strong>{station.routeName}</strong>
                </div>
                <div>
                  <span>الترتيب</span>
                  <strong>{station.sequence}</strong>
                </div>
                <div>
                  <span>الموقع</span>
                  <strong dir="ltr">
                    {station.lat.toFixed(5)}, {station.lng.toFixed(5)}
                  </strong>
                </div>
              </div>
              {editing ? (
                <form className="grid gap-3" onSubmit={save}>
                  <label className="field">
                    اسم المحطة
                    <input name="name" defaultValue={station.name} required />
                  </label>
                  <label className="field">
                    الترتيب
                    <input
                      name="position"
                      type="number"
                      min="1"
                      defaultValue={station.sequence}
                      required
                    />
                  </label>
                  <div className="flex gap-2">
                    <Button type="submit" className="flex-1" disabled={busy}>
                      <Check />
                      {busy ? "بيحفظ..." : "حفظ التعديل"}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                      إلغاء
                    </Button>
                  </div>
                </form>
              ) : confirming ? (
                <div className="grid gap-3">
                  <p className="text-xs text-muted-foreground">
                    حذف المحطة {station.name} من {station.routeName}. لو السيرفر رافض، السبب هيظهر هنا.
                  </p>
                  <div className="flex gap-2">
                    <Button variant="destructive" className="flex-1" disabled={busy} onClick={() => void remove()}>
                      تأكيد الحذف
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setConfirming(false)}>
                      إلغاء
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => setEditing(true)}>
                    تعديل المحطة
                  </Button>
                  <Button variant="destructive" onClick={() => setConfirming(true)}>
                    حذف المحطة
                  </Button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
function Users({ module }: { module: string }) {
  const [filter, setFilter] = useState(
    module === "students" ? "student" : module === "staff" ? "staff" : "all",
  );
  const [search, setSearch] = useState("");
  const [person, setPerson] = useState<string | null>(null);
  const { passengers, drivers, reload } = useBusTrack();
  const records = [
    ...passengers.map((p) => ({
      id: p.id,
      name: p.full_name ?? "بدون اسم",
      phone: p.phone ?? "",
      email: p.email ?? "",
      type: "student",
      label: "راكب",
      route: "—",
      status: p.status ?? "active",
      rides: p.completed_rides ?? 0,
      createdAt: p.created_at ?? null,
    })),
    ...drivers.map((d) => ({
      id: d.id,
      name: d.name,
      phone: d.phone,
      email: d.email,
      type: "staff",
      label: "سائق",
      route: d.vehicle || "—",
      status: d.accountStatus,
      rides: d.trips,
      createdAt: null,
    })),
  ];
  const selected = records.find((r) => r.id === person) ?? null;
  async function toggleSuspend() {
    if (!selected) return;
    const suspended = selected.status !== "suspended";
    try {
      await setUserSuspended(selected.id, suspended);
      toast.success(suspended ? "تم إيقاف الحساب" : "تم تنشيط الحساب");
      setPerson(null);
      reload();
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : "مش قادر أعدّل حالة الحساب");
    }
  }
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
                <th>الهاتف</th>
                <th>الفئة</th>
                <th>الحافلة / الخط</th>
                <th>الاشتراك</th>
              </tr>
            </thead>
            <tbody>
              {records
                .filter(
                  (r) =>
                    (filter === "all" || r.type === filter) &&
                    [r.name, r.phone, r.email].some((v) =>
                      v.toLowerCase().includes(search.toLowerCase()),
                    ),
                )
                .map((r) => (
                  <tr key={r.id} onClick={() => setPerson(r.id)}>
                    <td>
                      <div className="bus-cell">
                        <img className="avatar" src={personPhoto} alt={`صورة المستخدم ${r.name}`} />
                        {r.name}
                      </div>
                    </td>
                    <td dir="ltr" className="text-right">
                      {r.phone || "—"}
                    </td>
                    <td>{r.label}</td>
                    <td>{r.route}</td>
                    <td>
                      <span className={`badge ${r.status === "suspended" ? "offline" : ""}`}>
                        <i />
                        {r.status === "suspended" ? "موقوف" : "فعال"}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {!records.length && <div className="empty-state">لا يوجد مستخدمون على السيرفر بعد</div>}
        </div>
      </section>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setPerson(null);
        }}
      >
        <DialogContent dir="rtl">
          <DialogTitle className="text-right mt-2">{selected?.name}</DialogTitle>
          <DialogDescription className="text-right">
            بيانات الحساب والنقل على السيرفر
          </DialogDescription>
          {selected && (
            <div className="detail-grid">
              <div>
                <span>الحالة</span>
                <strong>{selected.status === "suspended" ? "حساب موقوف" : "حساب فعال"}</strong>
              </div>
              <div>
                <span>الفئة</span>
                <strong>{selected.label}</strong>
              </div>
              <div>
                <span>الهاتف</span>
                <strong dir="ltr">{selected.phone || "—"}</strong>
              </div>
              <div>
                <span>البريد الإلكتروني</span>
                <strong dir="ltr">{selected.email || "—"}</strong>
              </div>
              <div>
                <span>{selected.type === "staff" ? "الرحلات" : "الرحلات المكتملة"}</span>
                <strong>{selected.rides}</strong>
              </div>
              <div>
                <span>تاريخ التسجيل</span>
                <strong>{dateLabel(selected.createdAt)}</strong>
              </div>
            </div>
          )}
          <Button variant="outline" onClick={() => void toggleSuspend()}>
            {selected?.status === "suspended" ? "تنشيط الحساب" : "إيقاف الحساب"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
const tripStatusLabels: Record<string, string> = {
  active: "قيد التنفيذ",
  scheduled: "مجدولة",
  completed: "مكتملة",
  cancelled: "ملغاة",
};
function Operations() {
  const [day, setDay] = useState("today");
  const { trips } = useBusTrack();
  const dayStart = new Date();
  if (day === "tomorrow") dayStart.setDate(dayStart.getDate() + 1);
  const dayKey = dayStart.toISOString().slice(0, 10);
  const shown = trips.filter((trip) => {
    const stamp = trip.started_at ?? trip.scheduled_for ?? trip.created_at ?? "";
    if (!stamp) return false;
    const local = new Date(stamp);
    const key = new Date(local.getTime() - local.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
    return key === dayKey;
  });
  return (
    <>
      <section className="panel mb-5">
        <div className="panel-heading">
          <div>
            <h2>جدول الرحلات الثابتة</h2>
            <p>{dateLabel(dayStart.toISOString())}</p>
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
              {shown.map((trip) => (
                <tr key={trip.id}>
                  <td dir="ltr" className="text-right">
                    {trip.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td dir="ltr" className="text-right">
                    {trip.vehicle?.plate_number ?? "—"}
                  </td>
                  <td>{trip.route?.name ?? "—"}</td>
                  <td>{timeLabel(trip.started_at ?? trip.scheduled_for)}</td>
                  <td>{timeLabel(trip.ended_at ?? trip.scheduled_for)}</td>
                  <td>
                    <span className={`badge ${trip.status === "active" ? "" : "available"}`}>
                      <i />
                      {tripStatusLabels[trip.status] ?? trip.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!shown.length && (
            <div className="empty-state">
              لا توجد رحلات على السيرفر في {day === "today" ? "هذا اليوم" : "الغد"}
            </div>
          )}
        </div>
      </section>
      <ActivityPanel />
    </>
  );
}
function Settings() {
  const [saved, setSaved] = useState(false);
  const [language, setLanguage] = useState("ar");
  const [busy, setBusy] = useState(false);
  const { me } = useBusTrack();
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const { updateMe } = await import("@/lib/fleet-api");
      await updateMe({ locale: language });
      setSaved(true);
      toast.success("تم حفظ لغة الحساب على السيرفر");
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : "مش قادر أحفظ الإعدادات");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>إعدادات المنظومة</h2>
          <p>التفضيلات والتنبيهات والصلاحيات الإدارية</p>
        </div>
        <ShieldCheck size={20} className="text-primary" />
      </div>
      <form className="p-5 grid gap-6 max-w-2xl" onSubmit={save}>
        <div className="grid grid-cols-2 gap-4">
          <label className="field">
            اسم المؤسسة
            <input
              id="institution-name"
              name="institutionName"
              defaultValue="جامعة سوهاج"
              onChange={() => setSaved(false)}
            />
          </label>
          <label className="field">
            اللغة
            <select
              id="interface-language"
              name="language"
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                setSaved(false);
              }}
            >
              <option value="ar">العربية</option>
              <option value="en">English</option>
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
          <p className="text-[11px] text-muted-foreground mt-2">
            الـAPI فيها لغة الحساب بس. اسم المؤسسة وتفضيلات التنبيهات مش متخزنة على السيرفر لسه،
            فالتغييرات دي مش هتفضل بعد ما تقفل الصفحة.
          </p>
        </div>
        <div>
          <h3 className="font-medium mb-3">صلاحيات حسابك</h3>
          <div className="flex gap-3 flex-wrap">
            <span className="badge">
              <ShieldCheck size={12} />
              {me?.role === "admin" ? "مدير الأسطول" : (me?.role ?? "مدير")}
            </span>
            <span className="badge available">إدارة الأسطول</span>
            <span className="badge available">التقارير</span>
            <span className="badge available">إدارة المستخدمين</span>
          </div>
        </div>
        <Button type="submit" className="justify-self-start" disabled={busy}>
          <Check />
          {saved ? "تم حفظ التغييرات" : busy ? "بيحفظ..." : "حفظ التغييرات"}
        </Button>
      </form>
    </section>
  );
}
function Support() {
  const { threads, reloadThreads } = useBusTrack();
  const [activeTicket, setActiveTicket] = useState<string | null>(threads[0]?.id ?? null);
  const [reply, setReply] = useState("");
  const [search, setSearch] = useState("");
  const [messages, setMessages] = useState<ApiThreadMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const ticket = threads.find((item) => item.id === activeTicket) ?? threads[0] ?? null;
  const nameOf = (thread: typeof ticket) =>
    thread?.other_user?.full_name ??
    thread?.participants?.find((p) => p.role !== "admin")?.full_name ??
    "محادثة";
  const visibleTickets = threads.filter((item) =>
    `${nameOf(item)} ${item.last_message?.body ?? ""}`.includes(search),
  );
  async function openThread(id: string) {
    setActiveTicket(id);
    try {
      setMessages(await loadThreadMessages(id));
    } catch (failure) {
      setMessages([]);
      toast.error(failure instanceof Error ? failure.message : "مش قادر أجيب المحادثة");
    }
  }
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ticket || !reply.trim()) return;
    setBusy(true);
    try {
      await sendThreadMessage(ticket.id, reply.trim());
      setReply("");
      setMessages(await loadThreadMessages(ticket.id));
      await reloadThreads();
      toast.success("تم إرسال الرد على السيرفر");
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : "مش قادر أبعت الرد");
    } finally {
      setBusy(false);
    }
  }
  if (!threads.length) {
    return (
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>صندوق الدعم الفني</h2>
            <p className="text-xs text-muted-foreground mt-1">
              إدارة طلبات الدعم والرد على المستخدمين
            </p>
          </div>
        </div>
        <div className="empty-state">
          مفيش محادثات على السيرفر. الـAPI بتفتح المحادثة من ناحية الراكب أو السائق، والأدمن بيرد
          عليها من هنا.
        </div>
      </section>
    );
  }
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
              onClick={() => void openThread(item.id)}
              className={`text-right border rounded-xl p-4 transition-colors ${ticket?.id === item.id ? "border-primary bg-primary/5" : "hover:bg-muted/40"}`}
            >
              <div className="flex items-start gap-3">
                <div className="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                  {nameOf(item).slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-3">
                    <strong className="text-sm truncate">{nameOf(item)}</strong>
                    <span className="badge shrink-0">
                      {(item.unread_count ?? 0) > 0 ? "جديد" : "مقروء"}
                    </span>
                  </div>
                  <p className="text-xs mt-3 line-clamp-1">{item.last_message?.body ?? ""}</p>
                  <div className="flex justify-between text-[11px] text-muted-foreground mt-3">
                    <span>{item.id.slice(0, 8).toUpperCase()}</span>
                    <span>{sinceLabel(item.last_message?.created_at ?? item.updated_at)}</span>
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
              {nameOf(ticket).slice(0, 2)}
            </div>
            <div>
              <h2>{nameOf(ticket)}</h2>
              <p className="text-xs text-muted-foreground mt-1">
                {ticket?.other_user?.role === "driver" ? "سائق" : "راكب"}
              </p>
            </div>
          </div>
        </div>
        <div className="p-5 flex flex-1 flex-col justify-between gap-4 min-h-0">
          <div className="grid gap-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.sender?.role === "admin" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`size-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${message.sender?.role === "admin" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
                >
                  {(message.sender?.full_name ?? "؟").slice(0, 2)}
                </div>
                <div
                  className={`rounded-2xl p-4 max-w-2xl ${message.sender?.role === "admin" ? "bg-primary text-primary-foreground" : "bg-muted/60"}`}
                >
                  <div className="flex justify-between gap-6 text-xs font-semibold">
                    <span>{message.sender?.full_name ?? ""}</span>
                    <span className="font-normal opacity-70">{timeLabel(message.created_at)}</span>
                  </div>
                  <p className="text-sm mt-2 leading-6">{message.body}</p>
                </div>
              </div>
            ))}
            {!messages.length && (
              <div className="empty-state">مفيش رسائل في المحادثة دي لسه</div>
            )}
          </div>
          <form className="border-t pt-5 mt-6" onSubmit={send}>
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
                  onClick={() => toast.info("رفع الملفات للدعم لسه مش مربوط بالـAPI")}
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
                    onClick={() => toast.info("الـAPI مفيهاش إغلاق محادثة من ناحية الأدمن")}
                  >
                    إغلاق الطلب
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    className="rounded-full px-5 shadow-md shadow-primary/20"
                    disabled={busy}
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
  const { me } = useBusTrack();
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>الملف الشخصي</h2>
      </div>
      <div className="p-6 flex items-start gap-6">
        <img
          src={personPhoto}
          alt={me?.full_name ?? "مدير الأسطول"}
          className="size-24 rounded-full object-cover"
        />
        <div>
          <h2 className="text-xl font-semibold">{me?.full_name ?? "—"}</h2>
          <span className="badge mt-3">
            <ShieldCheck size={13} />
            {me?.role === "admin" ? "مدير الأسطول" : (me?.role ?? "مدير")}
          </span>
          <div className="detail-grid">
            <div>
              <span>البريد الإلكتروني</span>
              <strong dir="ltr">{me?.email ?? "—"}</strong>
            </div>
            <div>
              <span>الهاتف</span>
              <strong dir="ltr">{me?.phone ?? "—"}</strong>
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
