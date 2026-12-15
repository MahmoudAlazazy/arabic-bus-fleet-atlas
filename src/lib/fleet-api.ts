import { api } from "./api-client";
import type { BusRecord, RouteRecord } from "./bustrack-data";

type ApiDriver = { id: string; full_name: string };
type ApiVehicle = { id: string; plate_number: string; capacity: number };
type ApiPosition = { lat: number | string; lng: number | string; stale?: boolean };
type ApiTrip = {
  id: string;
  seats_taken?: number;
  route_name?: string;
  route_code?: string;
  route?: { id?: string; code?: string; name?: string };
};
export type ApiFleetItem = {
  driver?: ApiDriver;
  vehicle?: ApiVehicle;
  is_online?: boolean;
  position?: ApiPosition | null;
  trip?: ApiTrip | null;
};

type ApiOverview = {
  counts?: {
    buses?: number;
    active_trips?: number;
    online_drivers?: number;
    drivers?: number;
    passengers?: number;
    requests_today?: number;
    routes?: number;
  };
};

const number = (value: unknown): number => {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number.parseFloat(value) || 0;
  return 0;
};

/** One row of the live fleet, in the shape the screens already draw. */
export function toBusRecord(item: ApiFleetItem, index: number): BusRecord {
  const trip = item.trip ?? null;
  return {
    id: item.vehicle?.id ?? `trip-${index}`,
    plate: item.vehicle?.plate_number ?? "",
    driver: item.driver?.full_name ?? "بدون سائق",
    route: trip?.route?.code ?? trip?.route_code ?? trip?.route?.name ?? trip?.route_name ?? "",
    status: item.is_online === true ? "active" : "offline",
    seats: number(item.vehicle?.capacity),
    passengers: number(trip?.seats_taken),
    ...(trip?.id ? { tripId: trip.id } : {}),
    lat: number(item.position?.lat),
    lng: number(item.position?.lng),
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
  };
};

/** The live fleet and the counters for the top of the dashboard. */
export async function loadFleet(): Promise<FleetSnapshot> {
  const [fleet, overview] = await Promise.all([
    api.get<{ items: ApiFleetItem[] }>("/admin/fleet/live"),
    api.get<ApiOverview>("/admin/overview"),
  ]);
  const buses = (fleet.items ?? []).map(toBusRecord);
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
    },
  };
}

type ApiRoute = {
  id: string;
  code: string;
  name: string;
  direction?: string;
  color?: string;
  stations?: { name: string }[];
};

/** The routes the admin manages, in the shape the routes screen draws. */
export async function loadRoutes(): Promise<RouteRecord[]> {
  const data = await api.get<{ items: ApiRoute[] }>("/routes");
  return (data.items ?? []).map((route) => {
    const stops = (route.stations ?? []).map((station) => station.name);
    return {
      id: route.code || route.id,
      apiId: route.id,
      name: route.name,
      from: stops[0] ?? "",
      to: stops[stops.length - 1] ?? "",
      stops,
      buses: 0,
      active: 0,
      duration: 0,
      color: "orange",
    };
  });
}

export type AdminDriver = {
  id: string;
  name: string;
  applicationStatus: string | null;
  online: boolean;
};

/** The drivers the admin can put on a route. */
export async function loadDrivers(): Promise<AdminDriver[]> {
  const data = await api.get<{
    items: { id: string; full_name: string; application_status: string | null; is_online?: boolean }[];
  }>("/admin/drivers");
  return (data.items ?? []).map((driver) => ({
    id: driver.id,
    name: driver.full_name,
    applicationStatus: driver.application_status,
    online: driver.is_online === true,
  }));
}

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

export async function createRoute(input: { name: string; code: string; from: string; to: string }) {
  return api.post<{ route: { id: string } }>("/admin/routes", {
    name: input.name,
    code: input.code,
    direction: "outbound",
    color: "orange",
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
