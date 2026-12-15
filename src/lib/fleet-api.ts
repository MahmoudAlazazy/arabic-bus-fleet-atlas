import { api } from "./api-client";
import type { BusRecord, BusStatus, RouteRecord } from "./bustrack-data";

/* ------------------------------------------------------------------ shapes */

export type ApiVehicle = {
  id: string;
  plate_number: string;
  model?: string | null;
  color?: string | null;
  capacity?: number | null;
  is_active?: boolean;
  driver?: { id: string; full_name: string } | null;
};
export type ApiPosition = { lat: number | string; lng: number | string; updated_at?: string; stale?: boolean };
export type ApiFleetTrip = {
  id: string;
  status?: string;
  route_name?: string;
  route_code?: string;
  route_color?: string;
};
export type ApiFleetItem = {
  driver?: { id: string; full_name: string; status?: string } | null;
  vehicle?: ApiVehicle | null;
  is_online?: boolean;
  position?: ApiPosition | null;
  trip?: ApiFleetTrip | null;
};
export type ApiRouteStation = {
  id: string;
  name: string;
  lat?: number | string;
  lng?: number | string;
  sequence?: number;
};
export type ApiRoute = {
  id: string;
  code: string;
  name: string;
  direction?: string;
  color?: string;
  is_active?: boolean;
  stations?: ApiRouteStation[];
};
export type ApiTrip = {
  id: string;
  status: string;
  route?: { id?: string; code?: string; name?: string; color?: string } | null;
  driver?: { id?: string; full_name?: string; phone?: string } | null;
  vehicle?: { id?: string; plate_number?: string; model?: string; capacity?: number } | null;
  seats_total?: number;
  seats_available?: number;
  seats_taken?: number;
  scheduled_for?: string | null;
  started_at?: string | null;
  ended_at?: string | null;
  created_at?: string | null;
  location?: { lat?: number | string; lng?: number | string; updated_at?: string } | null;
};
export type ApiDriver = {
  id: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  status?: string;
  avatar_url?: string | null;
  application_status?: string | null;
  is_online?: boolean;
  total_trips?: number;
  rating?: number;
  vehicle?: { id?: string; plate_number?: string } | null;
  created_at?: string;
};
export type ApiApplication = {
  id: string;
  status: string;
  driver?: { id?: string; full_name?: string; email?: string; phone?: string; avatar_url?: string | null } | null;
  documents?: Record<string, string | null> | null;
  rejection_reason?: string | null;
  submitted_at?: string | null;
  reviewed_at?: string | null;
};
export type ApiPassenger = {
  id: string;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  status?: string;
  avatar_url?: string | null;
  completed_rides?: number;
  created_at?: string;
};
export type ApiRequest = {
  id: string;
  status: string;
  passenger?: { id?: string; full_name?: string; phone?: string } | null;
  driver?: { id?: string; full_name?: string } | null;
  pickup?: { label?: string | null; station_id?: string | null } | null;
  dropoff?: { label?: string | null } | null;
  passengers_count?: number;
  fare?: number | null;
  created_at?: string;
  trip_id?: string | null;
};
export type ApiNotification = {
  id: string;
  type: string;
  title: string;
  body?: string | null;
  data?: Record<string, unknown> | null;
  unread?: boolean;
  read_at?: string | null;
  created_at?: string;
};
export type ApiReportDay = { day: string; trips: number; riders: number; requests: number };
export type ApiMe = {
  id: string;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: string;
  status?: string;
  avatar_url?: string | null;
  locale?: string;
  dark_mode?: boolean;
};
export type ApiThread = {
  id: string;
  other_user?: { id?: string; full_name?: string; role?: string } | null;
  participants?: { id?: string; full_name?: string; role?: string }[];
  last_message?: { body?: string; created_at?: string } | null;
  unread_count?: number;
  created_at?: string;
  updated_at?: string;
};
export type ApiThreadMessage = {
  id: string;
  body?: string;
  sender?: { id?: string; full_name?: string; role?: string } | null;
  mine?: boolean;
  created_at?: string;
};

type List<T> = { items?: T[] };

/* ---------------------------------------------------------------- helpers */

const number = (value: unknown): number => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
};
const text = (value: unknown, fallback = ""): string =>
  typeof value === "string" && value.trim() !== "" ? value : fallback;

/** The short code the screens show for a vehicle. */
export function busCode(id: string): string {
  return id.replace(/[^0-9a-zA-Z]/g, "").slice(0, 8).toUpperCase();
}

function busStatus(
  vehicle: ApiVehicle,
  live: ApiFleetItem | undefined,
  hasTrip: boolean,
): BusStatus {
  if (hasTrip) return "active";
  if (vehicle.is_active === false) return "maintenance";
  if (!live?.driver) return "available";
  return live.is_online === true ? "available" : "offline";
}

/**
 * One row of the fleet, in the shape the screens already draw. The vehicle list
 * is the fleet; the live endpoint only carries the drivers that are running, so
 * a bus with no driver still gets a row here.
 */
export function toBusRecord(
  vehicle: ApiVehicle,
  live?: ApiFleetItem,
  seatsTaken?: number,
): BusRecord {
  const trip = live?.trip ?? null;
  return {
    id: vehicle.id,
    code: busCode(vehicle.id),
    tripId: trip?.id ?? null,
    tripStatus: trip?.status ?? null,
    plate: text(vehicle.plate_number, "بدون لوحة"),
    model: text(vehicle.model),
    driver: text(live?.driver?.full_name ?? vehicle.driver?.full_name, "بدون سائق"),
    driverId: live?.driver?.id ?? vehicle.driver?.id ?? null,
    route: text(trip?.route_code ?? trip?.route_name),
    routeName: text(trip?.route_name ?? trip?.route_code),
    status: busStatus(vehicle, live, Boolean(trip?.id)),
    seats: number(vehicle.capacity),
    passengers: number(seatsTaken),
    lat: number(live?.position?.lat),
    lng: number(live?.position?.lng),
    updatedAt: live?.position?.updated_at ?? null,
  };
}

export type FleetSnapshot = {
  buses: BusRecord[];
  metrics: {
    totalBuses: number;
    activeBuses: number;
    drivers: number;
    availableDrivers: number;
    passengers: number;
    routes: number;
    dailyTrips: number;
    offlineBuses: number;
    availableBuses: number;
    pendingApplications: number;
    ridersToday: number;
  };
};

type ApiOverview = {
  counts?: {
    buses?: number;
    active_trips?: number;
    online_drivers?: number;
    drivers?: number;
    passengers?: number;
    requests_today?: number;
    riders_today?: number;
    routes?: number;
    pending_applications?: number;
    open_requests?: number;
  };
};

/** The live fleet and the counters for the top of the dashboard. */
export async function loadFleet(): Promise<FleetSnapshot> {
  const [fleet, overview, trips, vehicles] = await Promise.all([
    api.get<List<ApiFleetItem>>("/admin/fleet/live"),
    api.get<ApiOverview>("/admin/overview"),
    api.get<List<ApiTrip>>("/admin/trips"),
    api.get<List<ApiVehicle>>("/admin/vehicles"),
  ]);
  // The live endpoint carries the trip but not how many seats are taken, so the
  // seat counts come from the trips list and are joined on the trip id.
  const seatsByTrip = new Map<string, number>();
  for (const trip of trips.items ?? []) {
    if (trip?.id) seatsByTrip.set(trip.id, number(trip.seats_taken));
  }
  // The live endpoint lists one row per driver, and only while that driver is
  // attached to a vehicle. The fleet itself is the vehicle list, so a bus that
  // has just been added (and has no driver yet) still gets a row.
  const liveByVehicle = new Map<string, ApiFleetItem>();
  for (const item of fleet.items ?? []) {
    if (item.vehicle?.id) liveByVehicle.set(item.vehicle.id, item);
  }
  const buses = (vehicles.items ?? []).map((vehicle) => {
    const live = liveByVehicle.get(vehicle.id);
    return toBusRecord(
      vehicle,
      live,
      live?.trip?.id ? seatsByTrip.get(live.trip.id) : undefined,
    );
  });
  const counts = overview.counts ?? {};
  return {
    buses,
    metrics: {
      totalBuses: number(counts.buses),
      activeBuses: number(counts.active_trips),
      drivers: number(counts.drivers),
      availableDrivers: number(counts.online_drivers),
      passengers: number(counts.passengers),
      routes: number(counts.routes),
      dailyTrips: number(counts.requests_today),
      offlineBuses: buses.filter((bus) => bus.status === "offline").length,
      availableBuses: buses.filter((bus) => bus.status === "available").length,
      pendingApplications: number(counts.pending_applications),
      ridersToday: number(counts.riders_today),
    },
  };
}

/** The routes the admin manages, with the stations the map draws. */
export async function loadRoutes(): Promise<RouteRecord[]> {
  const data = await api.get<List<ApiRoute>>("/routes");
  return (data.items ?? []).map((route, index) => {
    const stations = (route.stations ?? []).slice().sort((a, b) => number(a.sequence) - number(b.sequence));
    const points = stations.map((station) => ({
      id: station.id,
      name: station.name,
      lat: number(station.lat),
      lng: number(station.lng),
    }));
    const stops = points.map((point) => point.name);
    return {
      id: text(route.code, route.id),
      apiId: route.id,
      name: text(route.name, "بدون اسم"),
      from: stops[0] ?? "",
      to: stops[stops.length - 1] ?? "",
      stops,
      points,
      buses: 0,
      active: 0,
      // The console's palette has three route colours; the API's own hex is kept
      // for the report and the map, and the bucket keeps the design's classes.
      color: ["orange", "blue", "green"][index % 3] ?? "orange",
      hex: text(route.color, "#E8833A"),
      isActive: route.is_active !== false,
    };
  });
}

export type AdminDriver = {
  id: string;
  name: string;
  email: string;
  phone: string;
  applicationStatus: string | null;
  accountStatus: string;
  online: boolean;
  trips: number;
  rating: number;
  vehicle: string;
};

/** The drivers the admin can put on a route. */
export async function loadDrivers(): Promise<AdminDriver[]> {
  const data = await api.get<List<ApiDriver>>("/admin/drivers");
  return (data.items ?? []).map((driver) => ({
    id: driver.id,
    name: text(driver.full_name, "بدون اسم"),
    email: text(driver.email),
    phone: text(driver.phone),
    applicationStatus: driver.application_status ?? null,
    accountStatus: text(driver.status, "active"),
    online: driver.is_online === true,
    trips: number(driver.total_trips),
    rating: number(driver.rating),
    vehicle: text(driver.vehicle?.plate_number),
  }));
}

export async function loadApplications(): Promise<ApiApplication[]> {
  const data = await api.get<List<ApiApplication>>("/admin/driver-applications");
  return data.items ?? [];
}

export async function loadPassengers(): Promise<ApiPassenger[]> {
  const data = await api.get<List<ApiPassenger>>("/admin/passengers");
  return data.items ?? [];
}

export async function loadTrips(): Promise<ApiTrip[]> {
  const data = await api.get<List<ApiTrip>>("/admin/trips");
  return data.items ?? [];
}

export async function loadRequests(): Promise<ApiRequest[]> {
  const data = await api.get<List<ApiRequest>>("/admin/requests");
  return data.items ?? [];
}

export async function loadNotifications(): Promise<{ items: ApiNotification[]; unread: number }> {
  const [list, count] = await Promise.all([
    api.get<List<ApiNotification>>("/notifications"),
    api.get<{ unread_count?: number }>("/notifications/unread-count"),
  ]);
  return { items: list.items ?? [], unread: number(count.unread_count) };
}

export async function loadReport(): Promise<ApiReportDay[]> {
  const data = await api.get<List<ApiReportDay>>("/admin/reports/daily");
  return data.items ?? [];
}

export async function loadThreads(): Promise<ApiThread[]> {
  const data = await api.get<List<ApiThread>>("/threads");
  return data.items ?? [];
}

export async function loadThreadMessages(threadId: string): Promise<ApiThreadMessage[]> {
  const data = await api.get<List<ApiThreadMessage>>(`/threads/${threadId}/messages`);
  return data.items ?? [];
}

export async function loadMe(): Promise<ApiMe> {
  const data = await api.get<{ user: ApiMe }>("/auth/me");
  return data.user;
}

/* -------------------------------------------------------------- mutations */

/** Adds a bus to the fleet. */
export async function addVehicle(input: {
  plateNumber: string;
  model?: string;
  color?: string;
  capacity?: number;
  driverId?: string;
}) {
  return api.post<{ vehicle: { id: string } }>("/admin/vehicles", {
    plate_number: input.plateNumber,
    ...(input.model ? { model: input.model } : {}),
    ...(input.color ? { color: input.color } : {}),
    ...(input.capacity ? { capacity: input.capacity } : {}),
    ...(input.driverId ? { driver_id: input.driverId } : {}),
  });
}

/** Changes the fields the fleet table shows for one bus. */
export async function updateVehicle(
  vehicleId: string,
  input: { plateNumber?: string; model?: string; capacity?: number },
) {
  return api.patch<{ vehicle: { id: string } }>(`/admin/vehicles/${vehicleId}`, {
    ...(input.plateNumber ? { plate_number: input.plateNumber } : {}),
    ...(input.model ? { model: input.model } : {}),
    ...(input.capacity ? { capacity: input.capacity } : {}),
  });
}

/** Retires a bus. The API refuses while a trip is still running on it. */
export async function deleteVehicle(vehicleId: string) {
  return api.delete(`/admin/vehicles/${vehicleId}`);
}

/** Puts a driver on a route with a bus: that is what the API calls a trip. */
export async function assignDriverToRoute(input: {
  routeId: string;
  driverId: string;
  vehicleId: string;
}) {
  return api.post<{ trip: { id: string } }>("/admin/trips", {
    route_id: input.routeId,
    driver_id: input.driverId,
    vehicle_id: input.vehicleId,
  });
}

/** One passenger on, or one passenger off, on a live trip. */
export async function boardPassenger(tripId: string) {
  return api.post<{ trip: { seats_taken: number } }>(`/admin/trips/${tripId}/board`);
}

export async function alightPassenger(tripId: string) {
  return api.post<{ trip: { seats_taken: number } }>(`/admin/trips/${tripId}/alight`);
}

export async function approveApplication(applicationId: string) {
  return api.post(`/admin/driver-applications/${applicationId}/approve`);
}

export async function rejectApplication(applicationId: string, reason: string) {
  return api.post(`/admin/driver-applications/${applicationId}/reject`, { reason });
}

export async function setUserSuspended(userId: string, suspended: boolean) {
  return api.post(`/admin/users/${userId}/${suspended ? "suspend" : "activate"}`);
}

export async function createRoute(input: {
  name: string;
  code: string;
  direction?: string;
  color?: string;
}) {
  return api.post<{ route: { id: string } }>("/admin/routes", {
    name: input.name,
    code: input.code,
    direction: input.direction ?? "outbound",
    color: input.color ?? "#E8833A",
  });
}

export async function updateRoute(routeId: string, input: { isActive?: boolean; name?: string }) {
  return api.patch(`/admin/routes/${routeId}`, {
    ...(input.isActive === undefined ? {} : { is_active: input.isActive }),
    ...(input.name ? { name: input.name } : {}),
  });
}

export async function addStation(input: {
  routeId: string;
  name: string;
  lat: number;
  lng: number;
  sequence: number;
}) {
  return api.post(`/admin/routes/${input.routeId}/stations`, {
    name: input.name,
    lat: input.lat,
    lng: input.lng,
    sequence: input.sequence,
  });
}

/** Renames a station, moves it, or changes its place in the order. */
export async function updateStation(
  stationId: string,
  input: { name?: string; sequence?: number; lat?: number; lng?: number },
) {
  return api.patch(`/admin/stations/${stationId}`, {
    ...(input.name ? { name: input.name } : {}),
    ...(input.sequence ? { sequence: input.sequence } : {}),
    ...(input.lat === undefined ? {} : { lat: input.lat }),
    ...(input.lng === undefined ? {} : { lng: input.lng }),
  });
}

export async function deleteStation(stationId: string) {
  return api.delete(`/admin/stations/${stationId}`);
}

export async function markNotificationRead(id: string) {
  return api.post(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead() {
  return api.post("/notifications/read-all");
}

export async function sendThreadMessage(threadId: string, body: string) {
  return api.post(`/threads/${threadId}/messages`, { body });
}

export async function updateMe(input: { fullName?: string; phone?: string; locale?: string }) {
  return api.patch<{ user: ApiMe }>("/auth/me", {
    ...(input.fullName ? { full_name: input.fullName } : {}),
    ...(input.phone ? { phone: input.phone } : {}),
    ...(input.locale ? { locale: input.locale } : {}),
  });
}
