import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  initialBuses,
  routes as initialRoutes,
  type BusRecord,
  type RouteRecord,
} from "@/lib/bustrack-data";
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
};
const BusTrackContext = createContext<Context | null>(null);
export function BusTrackProvider({ children }: { children: ReactNode }) {
  const [buses, setBuses] = useState(initialBuses);
  const [query, setQuery] = useState("");
  const [action, setAction] = useState<ActionKind>(null);
  const [details, setDetails] = useState<BusRecord | null>(null);
  const [driverNames, setDriverNames] = useState(initialBuses.map((b) => b.driver));
  const [routes, setRoutes] = useState<RouteRecord[]>(initialRoutes);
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
    }),
    [buses, query, action, details, driverNames, routes],
  );
  return <BusTrackContext.Provider value={value}>{children}</BusTrackContext.Provider>;
}
export function useBusTrack() {
  const context = useContext(BusTrackContext);
  if (!context) throw new Error("BusTrack provider missing");
  return context;
}
