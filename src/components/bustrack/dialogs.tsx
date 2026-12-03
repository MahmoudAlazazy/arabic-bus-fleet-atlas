import { useState } from "react";
import { Bus, Download, Check, UserRound, Route, Clock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useBusTrack } from "./context";
import { routes, statusLabels, assignDriver, type BusRecord } from "@/lib/bustrack-data";
import fleetPhoto from "@/assets/university-fleet.asset.json";
export function exportReport(buses: BusRecord[]) {
  const csv =
    "\uFEFF" +
    [
      "الحافلة,اللوحة,السائق,الخط,الحالة",
      ...buses.map((b) => [b.id, b.plate, b.driver, b.route, statusLabels[b.status]].join(",")),
    ].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "BusTrack-fleet-report.csv";
  a.click();
  URL.revokeObjectURL(url);
  toast.success("تم تنزيل تقرير الأسطول");
}
export function ActionDialogs() {
  const { action, setAction, buses, setBuses, details, setDetails, driverNames, setDriverNames } =
    useBusTrack();
  const [reportReady, setReportReady] = useState(false);
  const titles = {
    bus: "إضافة حافلة جديدة",
    driver: "إضافة سائق جديد",
    assign: "تعيين سائق للحافلة",
    report: "إنشاء تقرير النقل",
  };
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (action === "bus") {
      const id = String(data.get("id")).trim().toUpperCase();
      if (buses.some((b) => b.id === id)) {
        toast.error("رقم الحافلة موجود بالفعل");
        return;
      }
      setBuses((prev) => [
        ...prev,
        {
          id,
          plate: String(data.get("plate")),
          driver: "غير معين",
          route: String(data.get("route")),
          status: "available",
          seats: Number(data.get("seats")),
          lat: 30.016,
          lng: 31.21,
        },
      ]);
      toast.success(`تمت إضافة الحافلة ${id}`);
    }
    if (action === "driver") {
      const name = String(data.get("name")).trim();
      setDriverNames((prev) => [...prev, name]);
      toast.success(`تمت إضافة السائق ${name}`);
    }
    if (action === "assign") {
      setBuses((prev) => assignDriver(prev, String(data.get("bus")), String(data.get("driver"))));
      toast.success("تم تعيين السائق للحافلة بنجاح");
    }
    if (action === "report") {
      setReportReady(true);
      return;
    }
    setAction(null);
  }
  return (
    <>
      <Dialog
        open={!!action}
        onOpenChange={(open) => {
          if (!open) {
            setAction(null);
            setReportReady(false);
          }
        }}
      >
        <DialogContent dir="rtl" className="max-w-md rounded-lg">
          <DialogTitle className="mt-3 text-right">{action ? titles[action] : ""}</DialogTitle>
          <DialogDescription className="text-right">
            {action === "bus"
              ? "بيانات الحافلة والانضمام إلى أحد خطوط الجامعة الثابتة."
              : action === "driver"
                ? "بيانات السائق ووثائق القيادة."
                : action === "assign"
                  ? "اختر الحافلة والسائق المسؤول عن خطها."
                  : "ملخص الأداء التشغيلي لمنظومة النقل."}
          </DialogDescription>
          {reportReady ? (
            <div className="py-6 text-center">
              <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-success-soft text-success">
                <Check />
              </div>
              <h3 className="font-semibold">التقرير جاهز للتنزيل</h3>
              <p className="mt-2 mb-5 text-xs text-muted-foreground">
                تقرير الأسطول · {buses.length} سجلات تشغيلية
              </p>
              <Button
                onClick={() => {
                  exportReport(buses);
                  setAction(null);
                  setReportReady(false);
                }}
              >
                <Download />
                تنزيل التقرير
              </Button>
            </div>
          ) : (
            <form key={action} onSubmit={submit} className="grid gap-4 mt-2">
              {action === "bus" && (
                <>
                  <label className="field">
                    رقم الحافلة
                    <input
                      name="id"
                      placeholder="BUS-049"
                      dir="ltr"
                      required
                      pattern="BUS-[0-9]{3}"
                      title="BUS-049"
                    />
                  </label>
                  <label className="field">
                    رقم اللوحة
                    <input name="plate" placeholder="أ ب ج ١٢٣٤" required />
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <label className="field">
                      سعة الركاب
                      <input
                        name="seats"
                        type="number"
                        min="1"
                        max="100"
                        defaultValue="48"
                        required
                      />
                    </label>
                    <label className="field">
                      الخط الثابت
                      <select name="route">
                        {routes.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.id} · {r.to}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </>
              )}
              {action === "driver" && (
                <>
                  <label className="field">
                    اسم السائق
                    <input name="name" required placeholder="الاسم الكامل" />
                  </label>
                  <label className="field">
                    رقم الهاتف
                    <input
                      name="phone"
                      type="tel"
                      dir="ltr"
                      pattern="[+0-9 -]{8,16}"
                      required
                      placeholder="01012345678"
                    />
                  </label>
                  <label className="field">
                    رقم رخصة القيادة
                    <input name="license" required placeholder="رقم الرخصة" />
                  </label>
                </>
              )}
              {action === "assign" && (
                <>
                  <label className="field">
                    الحافلة
                    <select name="bus">
                      {buses.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.id} · {b.driver}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    السائق
                    <select name="driver">
                      {driverNames.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </label>
                  <div className="rounded-md bg-accent p-3 text-xs text-primary flex items-center gap-2">
                    <Route size={16} />
                    يتم الحفاظ على خط الحافلة ومحطاتها الثابتة.
                  </div>
                </>
              )}
              {action === "report" && (
                <>
                  <label className="field">
                    نوع التقرير
                    <select name="type">
                      <option>أداء الأسطول</option>
                      <option>الرحلات اليومية</option>
                      <option>أداء الخطوط</option>
                    </select>
                  </label>
                  <label className="field">
                    الفترة
                    <select name="period">
                      <option>اليوم</option>
                      <option>هذا الأسبوع</option>
                      <option>هذا الشهر</option>
                    </select>
                  </label>
                  <label className="field">
                    الصيغة
                    <select>
                      <option>CSV · جدول بيانات</option>
                    </select>
                  </label>
                </>
              )}
              <div className="flex gap-2 mt-2">
                <Button type="submit" className="flex-1">
                  {action === "report" ? <Download /> : <Check />}
                  {action === "report" ? "إنشاء التقرير" : "حفظ البيانات"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setAction(null)}>
                  إلغاء
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!details}
        onOpenChange={(open) => {
          if (!open) setDetails(null);
        }}
      >
        <DialogContent dir="rtl" className="max-w-md rounded-lg">
          <DialogTitle className="text-right mt-3 flex items-center gap-2">
            <Bus className="text-primary" />
            تفاصيل الحافلة <span dir="ltr">{details?.id}</span>
          </DialogTitle>
          <DialogDescription className="text-right">
            معلومات المركبة وحالتها التشغيلية
          </DialogDescription>
          {details && (
            <>
              <img
                src={fleetPhoto.url}
                alt="حافلة النقل الجامعي"
                className="w-full aspect-video object-cover rounded-md"
              />
              <div className="detail-grid">
                <div>
                  <span>رقم اللوحة</span>
                  <strong>{details.plate}</strong>
                </div>
                <div>
                  <span>الحالة التشغيلية</span>
                  <span className={`badge ${details.status}`}>
                    <i />
                    {statusLabels[details.status]}
                  </span>
                </div>
                <div>
                  <span>السائق المعين</span>
                  <strong className="flex gap-2 items-center">
                    <UserRound size={14} />
                    {details.driver}
                  </strong>
                </div>
                <div>
                  <span>سعة الركاب</span>
                  <strong>{details.seats} راكبًا</strong>
                </div>
                <div>
                  <span>الخط الثابت</span>
                  <strong>{routes.find((r) => r.id === details.route)?.name}</strong>
                </div>
                <div>
                  <span>آخر تحديث</span>
                  <strong className="flex gap-2 items-center">
                    <Clock size={14} />
                    منذ ٥ ثوانٍ
                  </strong>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setDetails(null);
                  setAction("assign");
                }}
              >
                تغيير السائق المعين
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
