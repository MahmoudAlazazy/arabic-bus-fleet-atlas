import { api } from "./api-client";
import type { BusRecord, RouteRecord } from "./bustrack-data";

type ApiDriver = { id: string; full_name: string };
type ApiVehicle = { id: string; plate_number: string; capacity: number };
type ApiPosition = { lat: number | string; lng: number | string; stale?: boolean };
type ApiTrip = { id: string; seats_taken?: number; route?: { code?: string; name?: string } };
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
    route: trip?.route?.code ?? trip?.route?.name ?? "",
    status: item.is_online === true ? "active" : "offline",
    seats: number(item.vehicle?.capacity),
    passengers: number(trip?.seats_taken),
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
  const data = await api.get<{ items: ApiRoute[] }>("/admin/routes");
  return (data.items ?? []).map((route) => {
    const stops = (route.stations ?? []).map((station) => station.name);
    return {
      id: route.code || route.id,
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
