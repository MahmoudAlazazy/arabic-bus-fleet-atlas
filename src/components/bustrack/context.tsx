import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { type BusRecord, type RouteRecord } from "@/lib/bustrack-data";
import { hasToken } from "@/lib/api-client";
import {
  loadDrivers,
  loadFleet,
  loadRoutes,
  type AdminDriver,
  type FleetSnapshot,
} from "@/lib/fleet-api";
import { SignIn } from "./sign-in";
export type ActionKind = "bus" | "driver" | "assign" | "report" | "route" | "stop" | null;
type Context = {
  buses: BusRecord[];
  setBuses: React.Dispatch<React.SetStateAction<BusRecord[]>>;
  query: string;
  setQuery: (v: string) => void;
  action: ActionKind;
  setAction: (v: ActionKind) => void;
  details: BusRecord | null;
  setDetails: (v: BusRecord | null) => void;
  driverNames: string[];
  setDriverNames: React.Dispatch<React.SetStateAction<string[]>>;
  routes: RouteRecord[];
  setRoutes: React.Dispatch<React.SetStateAction<RouteRecord[]>>;
  metrics: FleetSnapshot["metrics"] | null;
  drivers: AdminDriver[];
  loading: boolean;
  error: string | null;
  reload: () => void;
};
const BusTrackContext = createContext<Context | null>(null);
export function BusTrackProvider({ children }: { children: ReactNode }) {
  // Nothing is seeded from sample data: the fleet, the counters and the routes
  // come from the API, and the screens render what it returns.
  const [buses, setBuses] = useState<BusRecord[]>([]);
  const [query, setQuery] = useState("");
  const [action, setAction] = useState<ActionKind>(null);
  const [details, setDetails] = useState<BusRecord | null>(null);
  const [driverNames, setDriverNames] = useState<string[]>([]);
  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [metrics, setMetrics] = useState<FleetSnapshot["metrics"] | null>(null);
  const [drivers, setDrivers] = useState<AdminDriver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(() => hasToken());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [snapshot, loadedRoutes, loadedDrivers] = await Promise.all([
        loadFleet(),
        loadRoutes(),
        loadDrivers(),
      ]);
      setBuses(snapshot.buses);
      setMetrics(snapshot.metrics);
      setDriverNames(loadedDrivers.map((driver) => driver.name));
      setRoutes(loadedRoutes);
      setDrivers(loadedDrivers);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "مش قادر أجيب بيانات الأسطول");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (signedIn) void load();
  }, [signedIn, load]);

  const value = useMemo<Context>(
    () => ({
      buses,
      setBuses,
      query,
      setQuery,
      action,
      setAction,
      details,
      setDetails,
      driverNames,
      setDriverNames,
      routes,
      setRoutes,
      metrics,
      drivers,
      loading,
      error,
      reload: () => void load(),
    }),
    [buses, query, action, details, driverNames, routes, metrics, drivers, loading, error, load],
  );
  if (!signedIn) {
    return <SignIn onSignedIn={() => setSignedIn(true)} />;
  }
  return <BusTrackContext.Provider value={value}>{children}</BusTrackContext.Provider>;
}
export function useBusTrack() {
  const context = useContext(BusTrackContext);
  if (!context) throw new Error("BusTrack provider missing");
  return context;
}
