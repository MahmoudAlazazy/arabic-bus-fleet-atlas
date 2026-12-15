import { describe, it, expect } from "vitest";
import {
  filterBuses,
  assignDriver,
  changePassengers,
  occupancyLabel,
  sinceLabel,
  type BusRecord,
} from "./bustrack-data";

const bus = (overrides: Partial<BusRecord> = {}): BusRecord => ({
  id: "vehicle-1",
  code: "VEHICLE1",
  tripId: null,
  tripStatus: null,
  plate: "أ ب ج 1234",
  model: "تويوتا كوستر",
  driver: "أحمد محمد علي",
  driverId: "driver-1",
  route: "R1",
  routeName: "خط الجامعة",
  status: "active",
  seats: 14,
  passengers: 5,
  lat: 26.559,
  lng: 31.694,
  updatedAt: null,
  ...overrides,
});

describe("BusTrack operational rules", () => {
  it("assigns a driver without changing a fixed route or stops", () => {
    const updated = assignDriver([bus()], "vehicle-1", "كريم نبيل");
    expect(updated[0]?.route).toBe("R1");
    expect(updated[0]?.driver).toBe("كريم نبيل");
  });
  it("filters by vehicle and operational status", () => {
    expect(filterBuses([bus()], "vehicle1", "active").map((b) => b.id)).toEqual(["vehicle-1"]);
    expect(filterBuses([bus()], "vehicle1", "maintenance")).toEqual([]);
  });
  it("matches case-insensitively and does not mutate the source collection", () => {
    const source = [bus()];
    expect(filterBuses(source, " VEHICLE1 ").map((b) => b.id)).toEqual(["vehicle-1"]);
    expect(source).toEqual([bus()]);
  });
  it("returns a new collection when assigning a known driver", () => {
    const source = [bus()];
    const updated = assignDriver(source, "vehicle-1", "كريم نبيل");
    expect(updated).not.toBe(source);
  });
});

describe("bus occupancy", () => {
  const full = bus({ seats: 2, passengers: 2 });
  it("never exceeds seat capacity", () =>
    expect(changePassengers([full], "vehicle-1", 1)[0]?.passengers).toBe(2));
  it("frees a seat when a passenger gets off", () =>
    expect(occupancyLabel({ seats: 2, passengers: 1 })).toBe("مقعد واحد فاضي"));
  it("shows full when every seat is taken", () => expect(occupancyLabel(full)).toBe("كامل العدد"));
  it("never goes below zero", () =>
    expect(changePassengers([bus({ passengers: 0 })], "vehicle-1", -1)[0]?.passengers).toBe(0));
});

describe("timestamps on the screens", () => {
  it("says how long ago a position was reported", () => {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60000).toISOString();
    expect(sinceLabel(tenMinutesAgo)).toBe("منذ 10 دقيقة");
  });
  it("has a placeholder when the API sends no time", () => expect(sinceLabel(null)).toBe("—"));
});
