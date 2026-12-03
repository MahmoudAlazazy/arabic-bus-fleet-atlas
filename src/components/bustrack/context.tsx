import { createContext, useContext, useState, type ReactNode } from "react";
import { initialBuses, type BusRecord } from "@/lib/bustrack-data";
export type ActionKind = "bus" | "driver" | "assign" | "report" | null;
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
};
const BusTrackContext = createContext<Context | null>(null);
export function BusTrackProvider({ children }: { children: ReactNode }) {
  const [buses, setBuses] = useState(initialBuses);
  const [query, setQuery] = useState("");
  const [action, setAction] = useState<ActionKind>(null);
  const [details, setDetails] = useState<BusRecord | null>(null);
  const [driverNames, setDriverNames] = useState(initialBuses.map((b) => b.driver));
  return (
    <BusTrackContext.Provider
      value={{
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
      }}
    >
      {children}
    </BusTrackContext.Provider>
  );
}
export function useBusTrack() {
  const context = useContext(BusTrackContext);
  if (!context) throw new Error("BusTrack provider missing");
  return context;
}
