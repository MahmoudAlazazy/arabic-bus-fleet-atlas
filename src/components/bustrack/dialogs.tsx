import { useState } from "react";
import { Bus, Download, Check, UserRound, Route, Clock, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useBusTrack } from "./context";
import { statusLabels, occupancyLabel, sinceLabel, type BusRecord } from "@/lib/bustrack-data";
import {
  addStation,
  addVehicle,
  deleteVehicle,
  updateVehicle,
  alightPassenger,
  approveApplication,
  assignDriverToRoute,
  boardPassenger,
  createRoute,
  rejectApplication,
} from "@/lib/fleet-api";
import busPhoto from "@/assets/Bus.jpg";
export function exportReport(buses: BusRecord[]) {
  const fix = (v: string) => {
    try {
      return decodeURIComponent(escape(v));
    } catch {
      return v;
    }
  };
  const esc = (v: string | number) =>
    String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const headers = ["م", "رقم الحافلة", "رقم اللوحة", "السائق", "الخط", "الحالة", "السعة"];
  const body = buses
    .slice()
    .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }))
    .map((b, i) => [
      i + 1,
      b.code,
      fix(b.plate),
      fix(b.driver),
      b.route,
      fix(statusLabels[b.status]),
      b.seats,
    ])
    .map(
      (r) =>
        `<Row>${r.map((v, i) => `<Cell ss:StyleID="${i === 0 || i === 1 || i === 4 || i === 6 ? "c" : "t"}"><Data ss:Type="${typeof v === "number" ? "Number" : "String"}">${esc(v)}</Data></Cell>`).join("")}</Row>`,
    )
    .join("");
  const report = `<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" xmlns:x="urn:schemas-microsoft-com:office:excel"><Styles><Style ss:ID="Default"><Font ss:FontName="Arial" ss:Size="10"/></Style><Style ss:ID="title"><Font ss:FontName="Arial" ss:Size="16" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#17365D" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center"/></Style><Style ss:ID="sub"><Interior ss:Color="#FFF2CC" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center"/></Style><Style ss:ID="h"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#1F4E78" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center"/></Style><Style ss:ID="t"><Alignment ss:Horizontal="Right"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Color="#D9E2F3"/></Borders></Style><Style ss:ID="c"><Alignment ss:Horizontal="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Color="#D9E2F3"/></Borders></Style></Styles><Worksheet ss:Name="تقرير الأسطول"><Table><Column ss:Width="40"/><Column ss:Width="90"/><Column ss:Width="145"/><Column ss:Width="160"/><Column ss:Width="70"/><Column ss:Width="110"/><Column ss:Width="60"/><Row ss:Height="32"><Cell ss:MergeAcross="6" ss:StyleID="title"><Data ss:Type="String">${esc(fix("سجل حافلات النقل | BusTrack"))}</Data></Cell></Row><Row ss:Height="22"><Cell ss:MergeAcross="6" ss:StyleID="sub"><Data ss:Type="String">${esc(fix("نموذج سجل تشغيل الحافلات والرحلات اليومية"))}</Data></Cell></Row><Row ss:Height="10"/><Row ss:Height="26" x:AutoFilter="R4C1:R4C7">${headers.map((h) => `<Cell ss:StyleID="h"><Data ss:Type="String">${esc(fix(h))}</Data></Cell>`).join("")}</Row>${body}</Table></Worksheet></Workbook>`;
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + report], { type: "application/vnd.ms-excel;charset=utf-8;" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "BusTrack-fleet-report.xls";
  link.click();
  URL.revokeObjectURL(url);
  toast.success("تم تنزيل التقرير بنفس تنسيق السجل");
}
export function ActionDialogs() {
  const { action, setAction, buses, drivers, reload, details, setDetails, routes, applications } =
    useBusTrack();
  const [reportReady, setReportReady] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = applications.filter((application) => application.status === "pending");
  const titles = {
    bus: "إضافة حافلة جديدة",
    driver: "طلبات انضمام السائقين",
    assign: "تعيين سائق للحافلة",
    report: "إنشاء تقرير النقل",
    route: "إضافة خط نقل",
    stop: "إضافة محطة",
  };
  /** Runs one admin action on the API and reloads the screens from it. */
  async function run(label: string, work: () => Promise<unknown>, success: string) {
    try {
      await work();
      toast.success(success);
      setAction(null);
      reload();
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : `مش قادر أنفذ: ${label}`);
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (action === "bus") {
      const plate = String(data.get("plate")).trim();
      const model = String(data.get("model") ?? "").trim();
      await run(
        "إضافة حافلة",
        () => {
          const capacity = Number(data.get("seats")) || 0;
          return addVehicle({
            plateNumber: plate,
            ...(model ? { model } : {}),
            ...(capacity > 0 ? { capacity } : {}),
          });
        },
        `تمت إضافة الحافلة ${plate}`,
      );
      return;
    }
    if (action === "driver") {
      // Drivers create their own account in the driver app and land here for
      // review; the dashboard reviews the applications the API holds.
      setAction(null);
      return;
    }
    if (action === "assign") {
      const busId = String(data.get("bus"));
      const bus = buses.find((b) => b.id === busId);
      const driver = drivers.find((d) => d.id === String(data.get("driver")));
      const route = routes.find((r) => r.id === String(data.get("route"))) ?? routes[0];
      if (!bus) {
        toast.error("اختار حافلة");
        return;
      }
      if (!driver) {
        toast.error("اختار سائق مسجل");
        return;
      }
      if (!route?.apiId) {
        toast.error("اختار خط للحافلة الأول");
        return;
      }
      await run(
        "تعيين سائق",
        () => assignDriverToRoute({ routeId: route.apiId, driverId: driver.id, vehicleId: bus.id }),
        `تم تعيين ${driver.name} على ${route.name}`,
      );
      return;
    }
    if (action === "report") {
      setReportReady(true);
      return;
    }
    if (action === "route") {
      const id = String(data.get("id")).trim().toUpperCase();
      if (routes.some((r) => r.id === id)) {
        toast.error("رقم الخط موجود بالفعل");
        return;
      }
      const from = String(data.get("from")).trim();
      const to = String(data.get("to")).trim();
      const stops = String(data.get("stops") ?? "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      await run(
        "إضافة خط",
        async () => {
          const created = await createRoute({ name: `${from} – ${to}`, code: id });
          const routeId = created?.route?.id;
          if (!routeId) return;
          // The stations the admin typed become real stations on the new route.
          for (let index = 0; index < stops.length; index += 1) {
            await addStation({
              routeId,
              name: stops[index] ?? "",
              lat: 26.559153,
              lng: 31.694834,
              sequence: index + 1,
            });
          }
        },
        `تمت إضافة الخط ${id} بمحطاته`,
      );
      return;
    }
    if (action === "stop") {
      const routeId = String(data.get("route"));
      const name = String(data.get("name")).trim();
      const position = Number(data.get("position"));
      const route = routes.find((r) => r.id === routeId);
      if (!route?.apiId) {
        toast.error("اختار خط");
        return;
      }
      const anchor = route.points[0];
      await run(
        "إضافة محطة",
        () =>
          addStation({
            routeId: route.apiId,
            name,
            lat: anchor?.lat ?? 26.559153,
            lng: anchor?.lng ?? 31.694834,
            sequence: Number.isFinite(position) && position > 0 ? position : 1,
          }),
        `تمت إضافة المحطة ${name}`,
      );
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
                ? "الطلبات اللي السائقين بعتوها من تطبيق السائق، والقرار فيها من هنا."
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
                    الموديل
                    <input name="model" placeholder="تويوتا كوستر" required />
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
                        defaultValue="14"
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
                    سبب الرفض (لو هترفض)
                    <input
                      name="reason"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="المستندات غير مكتملة"
                    />
                  </label>
                  <div className="grid gap-2 max-h-64 overflow-auto">
                    {pending.map((application) => (
                      <div
                        key={application.id}
                        className="flex items-center justify-between gap-3 rounded-md border p-3"
                      >
                        <div className="min-w-0">
                          <strong className="text-xs block truncate">
                            {application.driver?.full_name ?? "سائق"}
                          </strong>
                          <span className="text-[10px] text-muted-foreground" dir="ltr">
                            {application.driver?.phone ?? ""} · {sinceLabel(application.submitted_at)}
                          </span>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button
                            type="button"
                            size="sm"
                            className="h-7 text-[10px]"
                            onClick={() =>
                              void run(
                                "قبول الطلب",
                                () => approveApplication(application.id),
                                "تم قبول طلب السائق",
                              )
                            }
                          >
                            <Check size={12} />
                            قبول
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 text-[10px]"
                            onClick={() =>
                              void run(
                                "رفض الطلب",
                                () =>
                                  rejectApplication(
                                    application.id,
                                    rejectReason.trim() || "المستندات غير مكتملة",
                                  ),
                                "تم رفض الطلب",
                              )
                            }
                          >
                            <X size={12} />
                            رفض
                          </Button>
                        </div>
                      </div>
                    ))}
                    {!pending.length && (
                      <div className="empty-state">مفيش طلبات انضمام مستنية المراجعة</div>
                    )}
                  </div>
                </>
              )}
              {action === "assign" && (
                <>
                  <label className="field">
                    الحافلة
                    <select name="bus">
                      {buses.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.code} · {b.driver}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    السائق
                    <select name="driver">
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    الخط
                    <select name="route">
                      {routes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.id} · {r.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="rounded-md bg-accent p-3 text-xs text-primary flex items-center gap-2">
                    <Route size={16} />
                    التعيين بيفتح رحلة على الخط المختار للسائق والحافلة.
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
                    <select id="report-format" name="format">
                      <option>Excel · جدول بيانات</option>
                    </select>
                  </label>
                </>
              )}
              {action === "route" && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <label className="field">
                      كود الخط
                      <input name="id" dir="ltr" placeholder="R3" pattern="[A-Za-z0-9-]{2,10}" required />
                    </label>
                    <label className="field">
                      المدة بالدقائق
                      <input name="duration" type="number" min="1" defaultValue="30" />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <label className="field">
                      نقطة البداية
                      <input name="from" placeholder="الجامعة" required />
                    </label>
                    <label className="field">
                      نقطة النهاية
                      <input name="to" placeholder="الحي" required />
                    </label>
                  </div>
                  <label className="field">
                    محطات الخط <span className="text-muted-foreground">(كل محطة في سطر)</span>
                    <textarea
                      name="stops"
                      rows={5}
                      placeholder={"البوابة الرئيسية\nكلية الهندسة\nالمحطة النهائية"}
                      required
                    />
                  </label>
                </>
              )}
              {action === "stop" && (
                <>
                  <label className="field">
                    اسم المحطة
                    <input name="name" placeholder="ميدان التحرير" required />
                  </label>
                  <label className="field">
                    الخط
                    <select name="route" required>
                      {routes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.id} · {r.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    الترتيب
                    <input name="position" type="number" min="1" defaultValue="2" required />
                  </label>
                </>
              )}
              <div className="flex gap-2 mt-2">
                {action !== "driver" && (
                  <Button type="submit" className="flex-1">
                    {action === "report" ? <Download /> : <Check />}
                    {action === "report" ? "إنشاء التقرير" : "حفظ البيانات"}
                  </Button>
                )}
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
          if (!open) {
            setDetails(null);
            setEditing(false);
            setConfirmingDelete(false);
          }
        }}
      >
        <DialogContent dir="rtl" className="max-w-md rounded-lg">
          <DialogTitle className="text-right mt-3 flex items-center gap-2">
            <Bus className="text-primary" />
            تفاصيل الحافلة <span dir="ltr">{details?.code}</span>
          </DialogTitle>
          <DialogDescription className="text-right">
            معلومات المركبة وحالتها التشغيلية
          </DialogDescription>
          {details && (
            <>
              <img
                src={busPhoto}
                alt="حافلة النقل الجامعي"
                className="w-full aspect-video object-cover rounded-md"
              />
              <div className="detail-grid">
                <div>
                  <span>رقم اللوحة</span>
                  <strong>{details.plate}</strong>
                </div>
                <div>
                  <span>الموديل</span>
                  <strong>{details.model || "—"}</strong>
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
                <PassengerCounter busId={details.id} />
                <div>
                  <span>الخط الثابت</span>
                  <strong>{details.routeName || details.route || "—"}</strong>
                </div>
                <div>
                  <span>آخر تحديث</span>
                  <strong className="flex gap-2 items-center">
                    <Clock size={14} />
                    {sinceLabel(details.updatedAt)}
                  </strong>
                </div>
              </div>
              {editing ? (
                <form
                  className="grid gap-3"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    setBusy(true);
                    try {
                      const plate = String(data.get("plate") ?? "").trim();
                      const model = String(data.get("model") ?? "").trim();
                      const seats = Number(data.get("seats")) || 0;
                      await updateVehicle(details.id, {
                        ...(plate ? { plateNumber: plate } : {}),
                        ...(model ? { model } : {}),
                        ...(seats > 0 ? { capacity: seats } : {}),
                      });
                      toast.success("تم حفظ بيانات الحافلة");
                      setEditing(false);
                      setDetails(null);
                      reload();
                    } catch (failure) {
                      toast.error(
                        failure instanceof Error ? failure.message : "مش قادر أعدّل الحافلة",
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  <label className="field">
                    رقم اللوحة
                    <input name="plate" defaultValue={details.plate} required />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="field">
                      الموديل
                      <input name="model" defaultValue={details.model} />
                    </label>
                    <label className="field">
                      سعة الركاب
                      <input
                        name="seats"
                        type="number"
                        min="1"
                        max="100"
                        defaultValue={details.seats || 14}
                      />
                    </label>
                  </div>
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
              ) : confirmingDelete ? (
                <div className="grid gap-3">
                  <p className="text-xs text-muted-foreground">
                    حذف الحافلة {details.plate} نهائيًا من الأسطول. لو عليها رحلة شغالة السيرفر هيرفض.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="destructive"
                      className="flex-1"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          await deleteVehicle(details.id);
                          toast.success("تم حذف الحافلة");
                          setConfirmingDelete(false);
                          setDetails(null);
                          reload();
                        } catch (failure) {
                          toast.error(
                            failure instanceof Error ? failure.message : "مش قادر أحذف الحافلة",
                          );
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      تأكيد الحذف
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setConfirmingDelete(false)}
                    >
                      إلغاء
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDetails(null);
                      setAction("assign");
                    }}
                  >
                    تغيير السائق المعين
                  </Button>
                  <Button variant="outline" onClick={() => setEditing(true)}>
                    تعديل بيانات الحافلة
                  </Button>
                  <Button variant="destructive" onClick={() => setConfirmingDelete(true)}>
                    حذف الحافلة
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

function PassengerCounter({ busId }: { busId: string }) {
  const { buses, reload } = useBusTrack();
  const bus = buses.find((b) => b.id === busId);
  if (!bus) return null;
  const full = bus.passengers >= bus.seats;
  const tripId = bus.tripId;
  async function change(delta: number) {
    if (!tripId) {
      toast.error("الحافلة مش على رحلة دلوقتي");
      return;
    }
    try {
      if (delta > 0) await boardPassenger(tripId);
      else await alightPassenger(tripId);
      reload();
    } catch (failure) {
      toast.error(failure instanceof Error ? failure.message : "مش قادر أعدل عدد الركاب");
    }
  }
  return (
    <div className="col-span-full">
      <span>الركاب حاليًا</span>
      <div className="mt-1 flex items-center justify-between gap-3">
        <strong>
          {bus.passengers} / {bus.seats}{" "}
          <span className={full ? "text-destructive" : "text-primary"}>— {occupancyLabel(bus)}</span>
        </strong>
        <div className="flex gap-2">
          <button type="button" className="rounded-md border border-border px-3 py-1 text-sm disabled:opacity-40" disabled={bus.passengers <= 0} onClick={() => change(-1)}>نزول راكب</button>
          <button type="button" className="rounded-md bg-primary px-3 py-1 text-sm text-primary-foreground disabled:opacity-40" disabled={full} onClick={() => change(1)}>صعود راكب</button>
        </div>
      </div>
    </div>
  );
}
