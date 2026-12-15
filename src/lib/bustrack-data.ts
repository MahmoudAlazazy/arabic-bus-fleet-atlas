export type BusStatus = "active" | "available" | "maintenance" | "offline";
export type BusStatusFilter = BusStatus | "all";
export type BusRecord = {
  /** The vehicle's id on the API. */
  id: string;
  /** A short, stable code for the screens: the first eight characters of the vehicle id. */
  code: string;
  /** The live trip this bus is running, when it has one. */
  tripId: string | null;
  tripStatus: string | null;
  plate: string;
  model: string;
  driver: string;
  driverId: string | null;
  route: string;
  routeName: string;
  status: BusStatus;
  seats: number;
  passengers: number;
  lat: number;
  lng: number;
  /** When the position was last reported, from the API. */
  updatedAt: string | null;
};
export const statusLabels: Record<BusStatus, string> = {
  active: "في الخدمة",
  available: "متاحة",
  maintenance: "صيانة",
  offline: "خارج الخدمة",
};
export type RouteRecord = {
  /** The route code the screens show, such as R1. */
  id: string;
  /** The route's own id on the API. */
  apiId: string;
  name: string;
  from: string;
  to: string;
  stops: string[];
  /** The stations' coordinates, in the order the API returns them. */
  points: { lat: number; lng: number; name: string; id: string }[];
  buses: number;
  active: number;
  /** The design's colour bucket: orange, blue or green. */
  color: string;
  /** The route's own colour from the API. */
  hex: string;
  isActive: boolean;
};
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
      [bus.code, bus.id, bus.plate, bus.driver, bus.route, bus.routeName].some((value) =>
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

/** How long ago something happened, in the words the screens already use. */
export function sinceLabel(iso: string | null | undefined): string {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "—";
  const minutes = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (minutes < 1) return "منذ لحظات";
  if (minutes < 60) return `منذ ${minutes} دقيقة`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `منذ ${hours} ساعة`;
  const days = Math.round(hours / 24);
  return days === 1 ? "منذ يوم" : `منذ ${days} أيام`;
}

/** A clock time for a timestamp, in the dashboard's language. */
export function timeLabel(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-EG", { hour: "2-digit", minute: "2-digit" }).format(date);
}

/** A day for a timestamp, in the dashboard's language. */
export function dateLabel(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" }).format(
    date,
  );
}
