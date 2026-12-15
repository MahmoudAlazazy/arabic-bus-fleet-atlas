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
import { restoreSession, signOut as endSession } from "@/lib/api-client";
import {
  loadApplications,
  loadDrivers,
  loadFleet,
  loadMe,
  loadNotifications,
  loadPassengers,
  loadReport,
  loadRequests,
  loadRoutes,
  loadThreads,
  loadTrips,
  type AdminDriver,
  type ApiApplication,
  type ApiMe,
  type ApiNotification,
  type ApiPassenger,
  type ApiReportDay,
  type ApiRequest,
  type ApiThread,
  type ApiTrip,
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
  routes: RouteRecord[];
  metrics: FleetSnapshot["metrics"] | null;
  drivers: AdminDriver[];
  driverNames: string[];
  applications: ApiApplication[];
  passengers: ApiPassenger[];
  trips: ApiTrip[];
  requests: ApiRequest[];
  notifications: ApiNotification[];
  unread: number;
  report: ApiReportDay[];
  threads: ApiThread[];
  me: ApiMe | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
  reloadNotifications: () => Promise<void>;
  reloadThreads: () => Promise<void>;
  signOut: () => Promise<void>;
};
const BusTrackContext = createContext<Context | null>(null);
export function BusTrackProvider({ children }: { children: ReactNode }) {
  // Nothing is seeded from sample data: the fleet, the counters, the routes, the
  // people and the notifications all come from the API, and the screens render
  // what it returns.
  const [buses, setBuses] = useState<BusRecord[]>([]);
  const [query, setQuery] = useState("");
  const [action, setAction] = useState<ActionKind>(null);
  const [details, setDetails] = useState<BusRecord | null>(null);
  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [metrics, setMetrics] = useState<FleetSnapshot["metrics"] | null>(null);
  const [drivers, setDrivers] = useState<AdminDriver[]>([]);
  const [applications, setApplications] = useState<ApiApplication[]>([]);
  const [passengers, setPassengers] = useState<ApiPassenger[]>([]);
  const [trips, setTrips] = useState<ApiTrip[]>([]);
  const [requests, setRequests] = useState<ApiRequest[]>([]);
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [report, setReport] = useState<ApiReportDay[]>([]);
  const [threads, setThreads] = useState<ApiThread[]>([]);
  const [me, setMe] = useState<ApiMe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // A remembered session is restored before the first paint, so a returning
  // admin lands on the dashboard instead of the form.
  const [signedIn, setSignedIn] = useState(false);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    let alive = true;
    void restoreSession().then((restored) => {
      if (!alive) return;
      setSignedIn(restored);
      setBooting(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const reloadNotifications = useCallback(async () => {
    const result = await loadNotifications();
    setNotifications(result.items);
    setUnread(result.unread);
  }, []);

  const reloadThreads = useCallback(async () => {
    setThreads(await loadThreads());
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [snapshot, loadedRoutes, loadedDrivers, loadedApplications, loadedPassengers, loadedTrips, loadedRequests, loadedReport, account] =
        await Promise.all([
          loadFleet(),
          loadRoutes(),
          loadDrivers(),
          loadApplications(),
          loadPassengers(),
          loadTrips(),
          loadRequests(),
          loadReport(),
          loadMe(),
        ]);
      const busesByRoute = new Map<string, { total: number; active: number }>();
      for (const bus of snapshot.buses) {
        const entry = busesByRoute.get(bus.route) ?? { total: 0, active: 0 };
        entry.total += 1;
        if (bus.status === "active") entry.active += 1;
        busesByRoute.set(bus.route, entry);
      }
      setBuses(snapshot.buses);
      setMetrics(snapshot.metrics);
      setRoutes(
        loadedRoutes.map((route) => {
          const counts = busesByRoute.get(route.id) ?? { total: 0, active: 0 };
          return { ...route, buses: counts.total, active: counts.active };
        }),
      );
      setDrivers(loadedDrivers);
      setApplications(loadedApplications);
      setPassengers(loadedPassengers);
      setTrips(loadedTrips);
      setRequests(loadedRequests);
      setReport(loadedReport);
      setMe(account);
      const notificationsResult = await loadNotifications();
      setNotifications(notificationsResult.items);
      setUnread(notificationsResult.unread);
      setThreads(await loadThreads());
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "مش قادر أجيب بيانات الأسطول");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (signedIn) void load();
  }, [signedIn, load]);

  const signOut = useCallback(async () => {
    await endSession();
    setSignedIn(false);
  }, []);

  const driverNames = useMemo(() => drivers.map((driver) => driver.name), [drivers]);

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
      routes,
      metrics,
      drivers,
      driverNames,
      applications,
      passengers,
      trips,
      requests,
      notifications,
      unread,
      report,
      threads,
      me,
      loading,
      error,
      reload: () => void load(),
      reloadNotifications,
      reloadThreads,
      signOut,
    }),
    [
      buses,
      query,
      action,
      details,
      routes,
      metrics,
      drivers,
      driverNames,
      applications,
      passengers,
      trips,
      requests,
      notifications,
      unread,
      report,
      threads,
      me,
      loading,
      error,
      load,
      reloadNotifications,
      reloadThreads,
      signOut,
    ],
  );
  if (booting) {
    // Same background as the sign-in card, so nothing flashes white.
    return <div className="signin-root" aria-busy="true" />;
  }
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
