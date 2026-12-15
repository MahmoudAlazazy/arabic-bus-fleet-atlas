export type BusStatus = "active" | "available" | "maintenance" | "offline";
export type BusStatusFilter = BusStatus | "all";
export type BusRecord = {
  id: string;
  /** The live trip this bus is running, when it has one. */
  tripId?: string;
  plate: string;
  driver: string;
  route: string;
  status: BusStatus;
  seats: number;
  passengers: number;
  lat: number;
  lng: number;
};
export const statusLabels: Record<BusStatus, string> = {
  active: "في الخدمة",
  available: "متاحة",
  maintenance: "صيانة",
  offline: "خارج الخدمة",
};
export const fleetMetrics = {
  totalBuses: 48,
  activeBuses: 36,
  drivers: 64,
  availableDrivers: 42,
  passengers: 12480,
  routes: 14,
  dailyTrips: 245,
  offlineBuses: 3,
};
export const initialBuses: BusRecord[] = [
  {
    id: "BUS-024",
    plate: "أ ب ج ١٢٣٤",
    driver: "محمود العزازي",
    route: "R-01",
    status: "active",
    seats: 48,
    passengers: 48,
    lat: 30.023,
    lng: 31.211,
  },
  {
    id: "BUS-012",
    plate: "س ص ع ٥٦٧٨",
    driver: "محمود علي",
    route: "R-02",
    status: "active",
    seats: 45,
    passengers: 31,
    lat: 30.031,
    lng: 31.202,
  },
  {
    id: "BUS-008",
    plate: "د هـ و ٩٠١٢",
    driver: "محمد حسن",
    route: "R-03",
    status: "active",
    seats: 48,
    passengers: 40,
    lat: 30.017,
    lng: 31.192,
  },
  {
    id: "BUS-036",
    plate: "ك ل م ٣٤٥٦",
    driver: "خالد إبراهيم",
    route: "R-01",
    status: "available",
    seats: 50,
    passengers: 0,
    lat: 30.028,
    lng: 31.218,
  },
  {
    id: "BUS-041",
    plate: "ن س ق ٧٨٩٠",
    driver: "عمر مصطفى",
    route: "R-02",
    status: "maintenance",
    seats: 45,
    passengers: 12,
    lat: 30.013,
    lng: 31.207,
  },
  {
    id: "BUS-019",
    plate: "ر ت ف ٢٤٦٨",
    driver: "محمود العزازي",
    route: "R-03",
    status: "offline",
    seats: 48,
    passengers: 0,
    lat: 30.021,
    lng: 31.184,
  },
];
export type RouteRecord = {
  id: string;
  /** The route's own id on the API; the id above is the code the screens show. */
  apiId?: string;
  name: string;
  from: string;
  to: string;
  stops: string[];
  buses: number;
  active: number;
  duration: number;
  color: string;
};
export const routes: RouteRecord[] = [
  {
    id: "R-01",
    name: "الحرم الجامعي – مدينة نصر",
    from: "الحرم الجامعي",
    to: "مدينة نصر",
    stops: ["البوابة الرئيسية", "كلية الهندسة", "ميدان الجيزة", "محطة الدقي", "مدينة نصر"],
    buses: 8,
    active: 6,
    duration: 45,
    color: "orange",
  },
  {
    id: "R-02",
    name: "الحرم الجامعي – المهندسين",
    from: "الحرم الجامعي",
    to: "المهندسين",
    stops: ["البوابة الرئيسية", "كلية الطب", "ميدان النهضة", "جامعة الدول", "المهندسين"],
    buses: 5,
    active: 4,
    duration: 35,
    color: "blue",
  },
  {
    id: "R-03",
    name: "الحرم الجامعي – الهرم",
    from: "الحرم الجامعي",
    to: "الهرم",
    stops: ["البوابة الرئيسية", "كلية الزراعة", "ميدان الجيزة", "شارع فيصل", "الهرم"],
    buses: 4,
    active: 3,
    duration: 40,
    color: "green",
  },
];
export const drivers = [
  "محمود العزازي",
  "محمود علي",
  "محمد حسن",
  "خالد إبراهيم",
  "عمر مصطفى",
  "محمود العزازي",
];
export const alerts = [
  {
    title: "حافلة تحتاج إلى صيانة",
    body: "الحافلة BUS-041 تحتاج إلى فحص دوري للمحرك.",
    time: "منذ ١٠ دقائق",
    type: "warning",
    bus: "BUS-041",
  },
  {
    title: "تأخر في موعد الوصول",
    body: "الحافلة BUS-012 متأخرة ٨ دقائق على خط المهندسين.",
    time: "منذ ١٥ دقيقة",
    type: "warning",
    bus: "BUS-012",
  },
  {
    title: "وثائق سائق تحتاج للمراجعة",
    body: "رخصة القيادة للسائق خالد إبراهيم تنتهي خلال ٧ أيام.",
    time: "منذ ٣٠ دقيقة",
    type: "info",
    bus: "BUS-036",
  },
];
export const activities = [
  { title: "انطلقت الحافلة BUS-024 على خط مدينة نصر", time: "منذ دقيقتين", kind: "departure" },
  { title: "وصلت الحافلة BUS-008 إلى محطة كلية الهندسة", time: "منذ ٥ دقائق", kind: "arrival" },
  { title: "تم تعيين السائق محمود علي للحافلة BUS-012", time: "منذ ١٢ دقيقة", kind: "assignment" },
  { title: "اكتملت رحلة الحافلة BUS-036 بنجاح", time: "منذ ٢٠ دقيقة", kind: "complete" },
];
export const weeklyData = [
  { day: "السبت", trips: 145, previous: 110 },
  { day: "الأحد", trips: 210, previous: 175 },
  { day: "الإثنين", trips: 185, previous: 163 },
  { day: "الثلاثاء", trips: 260, previous: 210 },
  { day: "الأربعاء", trips: 220, previous: 191 },
  { day: "الخميس", trips: 245, previous: 198 },
  { day: "الجمعة", trips: 170, previous: 130 },
];
export const moduleTitles: Record<string, string> = {
  fleet: "إدارة الأسطول",
  assignment: "تعيين السائقين للحافلات",
  buses: "الحافلات",
  drivers: "السائقون",
  network: "شبكة النقل",
  routes: "إدارة الخطوط",
  stops: "المحطات والمواقف",
  tracking: "التتبع المباشر",
  users: "إدارة المستخدمين",
  students: "الطلاب",
  staff: "هيئة التدريس والموظفون",
  operations: "العمليات والرحلات",
  reports: "التقارير والتحليلات",
  support: "التواصل والدعم",
  settings: "الإعدادات والصلاحيات",
  notifications: "الإشعارات والتنبيهات",
  profile: "الملف الشخصي",
};
export function filterBuses(
  buses: readonly BusRecord[],
  query: string,
  status: BusStatusFilter = "all",
): BusRecord[] {
  const term = query.trim().toLocaleLowerCase();
  return buses.filter(
    (bus) =>
      (status === "all" || bus.status === status) &&
      [bus.id, bus.plate, bus.driver, bus.route].some((value) =>
        value.toLocaleLowerCase().includes(term),
      ),
  );
}

export function assignDriver(
  buses: readonly BusRecord[],
  busId: BusRecord["id"],
  driver: string,
): BusRecord[] {
  return buses.map((bus) => (bus.id === busId ? { ...bus, driver } : bus));
}

/** Clamp a passenger count between 0 and the bus's seat capacity. */
export function changePassengers(buses: BusRecord[], id: string, delta: number): BusRecord[] {
  return buses.map((b) =>
    b.id === id ? { ...b, passengers: Math.min(b.seats, Math.max(0, b.passengers + delta)) } : b,
  );
}
export function occupancyLabel(bus: Pick<BusRecord, "seats" | "passengers">): string {
  const free = bus.seats - bus.passengers;
  if (free <= 0) return "كامل العدد";
  if (bus.passengers === 0) return "فارغ";
  return free === 1 ? "مقعد واحد فاضي" : `${free} مقعد فاضي`;
}
