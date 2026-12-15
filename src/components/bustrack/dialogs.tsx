import { useState } from "react";
import { Bus, Download, Check, UserRound, Route, Clock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useBusTrack } from "./context";
import { statusLabels, occupancyLabel, type BusRecord } from "@/lib/bustrack-data";
import {
  addStation,
  addVehicle,
  alightPassenger,
  approveApplication,
  assignDriverToRoute,
  boardPassenger,
  createRoute,
  rejectApplication,
  setUserSuspended,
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
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
    .map((b, i) => [
      i + 1,
      b.id,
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
  const report = `<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" xmlns:x="urn:schemas-microsoft-com:office:excel"><Styles><Style ss:ID="Default"><Font ss:FontName="Arial" ss:Size="10"/></Style><Style ss:ID="title"><Font ss:FontName="Arial" ss:Size="16" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#17365D" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center"/></Style><Style ss:ID="sub"><Interior ss:Color="#FFF2CC" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center"/></Style><Style ss:ID="h"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#1F4E78" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center"/></Style><Style ss:ID="t"><Alignment ss:Horizontal="Right"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Color="#D9E2F3"/></Borders></Style><Style ss:ID="c"><Alignment ss:Horizontal="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Color="#D9E2F3"/></Borders></Style></Styles><Worksheet ss:Name="تقرير الأسطول"><Table><Column ss:Width="40"/><Column ss:Width="90"/><Column ss:Width="145"/><Column ss:Width="160"/><Column ss:Width="70"/><Column ss:Width="110"/><Column ss:Width="60"/><Row ss:Height="32"><Cell ss:MergeAcross="6" ss:StyleID="title"><Data ss:Type="String">${esc(fix("سجل حافلات النقل المدرسي | BusTrack"))}</Data></Cell></Row><Row ss:Height="22"><Cell ss:MergeAcross="6" ss:StyleID="sub"><Data ss:Type="String">${esc(fix("نموذج سجل تشغيل الحافلات والرحلات اليومية"))}</Data></Cell></Row><Row ss:Height="10"/><Row ss:Height="26" x:AutoFilter="R4C1:R4C7">${headers.map((h) => `<Cell ss:StyleID="h"><Data ss:Type="String">${esc(fix(h))}</Data></Cell>`).join("")}</Row>${body}</Table></Worksheet></Workbook>`;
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

function exportLegacyPlainReport(buses: BusRecord[]) {
  const fixArabic = (value: string) => {
    try {
      return decodeURIComponent(escape(value));
    } catch {
      return value;
    }
  };
  const escapeXml = (value: string | number) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  const columns = ["م", "رقم الحافلة", "رقم اللوحة", "السائق", "الخط", "الحالة", "السعة"];
  const rows = buses
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
    .map((bus, index) => [
      index + 1,
      bus.id,
      fixArabic(bus.plate),
      fixArabic(bus.driver),
      bus.route,
      fixArabic(statusLabels[bus.status]),
      bus.seats,
    ])
    .map(
      (row) =>
        `<Row>${row.map((value, index) => `<Cell ss:StyleID="${index === 0 || index === 1 || index === 4 || index === 6 ? "center" : "text"}"><Data ss:Type="${typeof value === "number" ? "Number" : "String"}">${escapeXml(value)}</Data></Cell>`).join("")}</Row>`,
    )
    .join("");
  const report = `<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="Default"><Font ss:FontName="Arial" ss:Size="10"/><Alignment ss:Vertical="Center"/></Style><Style ss:ID="header"><Font ss:FontName="Arial" ss:Size="10" ss:Bold="1"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#000000"/></Borders></Style><Style ss:ID="text"><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Color="#BFBFBF"/></Borders></Style><Style ss:ID="center"><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Color="#BFBFBF"/></Borders></Style></Styles><Worksheet ss:Name="تقرير الأسطول"><Table><Column ss:Width="40"/><Column ss:Width="90"/><Column ss:Width="145"/><Column ss:Width="160"/><Column ss:Width="70"/><Column ss:Width="110"/><Column ss:Width="60"/><Row ss:Height="26">${columns.map((column) => `<Cell ss:StyleID="header"><Data ss:Type="String">${escapeXml(fixArabic(column))}</Data></Cell>`).join("")}</Row>${rows}</Table></Worksheet></Workbook>`;
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + report], { type: "application/vnd.ms-excel;charset=utf-8;" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "BusTrack-fleet-report.xls";
  link.click();
  URL.revokeObjectURL(url);
  toast.success("تم تنزيل التقرير كجدول Excel");
}

function exportStyledExcelReport(buses: BusRecord[]) {
  const fixArabic = (value: string) => {
    try {
      return decodeURIComponent(escape(value));
    } catch {
      return value;
    }
  };
  const escapeXml = (value: string | number) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  const counts = buses.reduce(
    (acc, bus) => {
      acc[bus.status] += 1;
      return acc;
    },
    { active: 0, available: 0, maintenance: 0, offline: 0 } as Record<BusRecord["status"], number>,
  );
  const rows = buses
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
    .map(
      (bus, index) => `
    <Row><Cell ss:StyleID="cellCenter"><Data ss:Type="Number">${index + 1}</Data></Cell><Cell ss:StyleID="cellCode"><Data ss:Type="String">${escapeXml(bus.id)}</Data></Cell><Cell><Data ss:Type="String">${escapeXml(fixArabic(bus.plate))}</Data></Cell><Cell><Data ss:Type="String">${escapeXml(fixArabic(bus.driver))}</Data></Cell><Cell ss:StyleID="cellCode"><Data ss:Type="String">${escapeXml(bus.route)}</Data></Cell><Cell><Data ss:Type="String">${escapeXml(fixArabic(statusLabels[bus.status]))}</Data></Cell><Cell ss:StyleID="cellCenter"><Data ss:Type="Number">${bus.seats}</Data></Cell></Row>`,
    )
    .join("");
  const report = `<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles>
    <Style ss:ID="Default"><Font ss:FontName="Arial" ss:Size="10"/><Alignment ss:Vertical="Center"/></Style><Style ss:ID="title"><Font ss:FontName="Arial" ss:Size="18" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#14213D" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center"/></Style><Style ss:ID="subtitle"><Font ss:FontName="Arial" ss:Color="#6B7280"/><Alignment ss:Horizontal="Right"/></Style><Style ss:ID="kpiLabel"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#B08D57" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center"/></Style><Style ss:ID="kpiValue"><Font ss:Size="16" ss:Bold="1" ss:Color="#14213D"/><Interior ss:Color="#F5F1EA" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center"/></Style><Style ss:ID="header"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#1F3A5F" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center"/></Style><Style ss:ID="cell"><Alignment ss:Horizontal="Right"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Color="#E5E7EB"/></Borders></Style><Style ss:ID="cellCenter"><Alignment ss:Horizontal="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Color="#E5E7EB"/></Borders></Style><Style ss:ID="cellCode"><Font ss:Color="#1F3A5F" ss:Bold="1"/><Alignment ss:Horizontal="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Color="#E5E7EB"/></Borders></Style></Styles>
  <Worksheet ss:Name="ملخص الأسطول"><Table><Column ss:Width="150"/><Column ss:Width="110"/><Column ss:Width="150"/><Column ss:Width="110"/><Row ss:Height="36"><Cell ss:MergeAcross="3" ss:StyleID="title"><Data ss:Type="String">${escapeXml(fixArabic("تقرير أسطول BusTrack"))}</Data></Cell></Row><Row><Cell ss:MergeAcross="3" ss:StyleID="subtitle"><Data ss:Type="String">${escapeXml(fixArabic("تقرير تشغيلي منظم · تم الإنشاء في ") + new Intl.DateTimeFormat("ar-EG", { dateStyle: "full", timeStyle: "short" }).format(new Date()))}</Data></Cell></Row><Row ss:Height="26"><Cell ss:StyleID="kpiLabel"><Data ss:Type="String">${escapeXml(fixArabic("إجمالي الحافلات"))}</Data></Cell><Cell ss:StyleID="kpiValue"><Data ss:Type="Number">${buses.length}</Data></Cell><Cell ss:StyleID="kpiLabel"><Data ss:Type="String">${escapeXml(fixArabic("في الخدمة"))}</Data></Cell><Cell ss:StyleID="kpiValue"><Data ss:Type="Number">${counts.active}</Data></Cell></Row><Row ss:Height="26"><Cell ss:StyleID="kpiLabel"><Data ss:Type="String">${escapeXml(fixArabic("متاحة"))}</Data></Cell><Cell ss:StyleID="kpiValue"><Data ss:Type="Number">${counts.available}</Data></Cell><Cell ss:StyleID="kpiLabel"><Data ss:Type="String">${escapeXml(fixArabic("تحتاج صيانة"))}</Data></Cell><Cell ss:StyleID="kpiValue"><Data ss:Type="Number">${counts.maintenance}</Data></Cell></Row><Row ss:Height="26"><Cell ss:StyleID="kpiLabel"><Data ss:Type="String">${escapeXml(fixArabic("خارج الخدمة"))}</Data></Cell><Cell ss:StyleID="kpiValue"><Data ss:Type="Number">${counts.offline}</Data></Cell></Row></Table></Worksheet><Worksheet ss:Name="تفاصيل الأسطول"><Table><Column ss:Width="45"/><Column ss:Width="90"/><Column ss:Width="145"/><Column ss:Width="160"/><Column ss:Width="70"/><Column ss:Width="110"/><Column ss:Width="65"/><Row ss:Height="36"><Cell ss:MergeAcross="6" ss:StyleID="title"><Data ss:Type="String">${escapeXml(fixArabic("تفاصيل الحافلات"))}</Data></Cell></Row><Row ss:Height="28">${["م", "رقم الحافلة", "رقم اللوحة", "السائق", "الخط", "الحالة", "السعة"].map((label) => `<Cell ss:StyleID="header"><Data ss:Type="String">${escapeXml(fixArabic(label))}</Data></Cell>`).join("")}</Row>${rows}</Table></Worksheet></Workbook>`;
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + report], { type: "application/vnd.ms-excel;charset=utf-8;" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "BusTrack-fleet-report.xls";
  a.click();
  URL.revokeObjectURL(url);
  toast.success("تم تنزيل تقرير الأسطول بصيغة Excel منسقة");
}

// Kept as a fallback reference for the legacy CSV format.
function exportLegacyCsvReport(buses: BusRecord[]) {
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
  const {
    action,
    setAction,
    buses,
    drivers,
    reload,
    details,
    setDetails,
    driverNames,
    setDriverNames,
    routes,
    setRoutes,
  } = useBusTrack();
  const [reportReady, setReportReady] = useState(false);
  const titles = {
    bus: "إضافة حافلة جديدة",
    driver: "إضافة سائق جديد",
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
      await run(
        "إضافة حافلة",
        () => {
          const capacity = Number(data.get("seats")) || 0;
          return addVehicle({ plateNumber: plate, ...(capacity > 0 ? { capacity } : {}) });
        },
        `تمت إضافة الحافلة ${plate}`,
      );
      return;
    }
    if (action === "driver") {
      // Drivers create their own account in the driver app and land here after
      // review; the dashboard cannot invent one for them.
      toast.info("السائق بيسجل من تطبيق السائق، وبعد المراجعة بيظهر هنا");
      setAction(null);
      return;
    }
    if (action === "assign") {
      const busId = String(data.get("bus"));
      const bus = buses.find((b) => b.id === busId);
      const driver = drivers.find((d) => d.name === String(data.get("driver")));
      const route = routes.find((r) => r.id === bus?.route) ?? routes[0];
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
        () => assignDriverToRoute({ routeId: route.apiId!, driverId: driver.id, vehicleId: bus.id }),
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
      await run(
        "إضافة خط",
        () => createRoute({ name: `${from} – ${to}`, code: id, from, to }),
        `تمت إضافة الخط ${id}`,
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
      await run(
        "إضافة محطة",
        () =>
          addStation({
            routeId: route.apiId!,
            name,
            lat: Number(data.get("lat")) || 0,
            lng: Number(data.get("lng")) || 0,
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
                    <select id="report-format" name="format">
                      <option>CSV · جدول بيانات</option>
                    </select>
                  </label>
                </>
              )}
              {action === "route" && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <label className="field">
                      كود الخط
                      <input name="id" dir="ltr" placeholder="R-04" pattern="R-[0-9]{2}" required />
                    </label>
                    <label className="field">
                      المدة بالدقائق
                      <input name="duration" type="number" min="1" defaultValue="30" required />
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
