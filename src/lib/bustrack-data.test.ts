import { describe, it, expect } from "vitest";
import { fleetMetrics, routes, initialBuses, filterBuses, assignDriver } from "./bustrack-data";
describe("BusTrack operational rules", () => {
  it("starts with 48 buses", () => expect(fleetMetrics.totalBuses).toBe(48));
  it("has 36 active buses", () => expect(fleetMetrics.activeBuses).toBe(36));
  it("has 64 drivers", () => expect(fleetMetrics.drivers).toBe(64));
  it("has 42 available drivers", () => expect(fleetMetrics.availableDrivers).toBe(42));
  it("serves 12480 passengers", () => expect(fleetMetrics.passengers).toBe(12480));
  it("has 14 fixed routes", () => expect(fleetMetrics.routes).toBe(14));
  it("runs 245 daily trips", () => expect(fleetMetrics.dailyTrips).toBe(245));
  it("has 3 buses out of service", () => expect(fleetMetrics.offlineBuses).toBe(3));
  it("assigns a driver without changing a fixed route or stops", () => {
    const updated = assignDriver(initialBuses, "BUS-024", "محمود علي");
    expect(updated.find((b) => b.id === "BUS-024")?.route).toBe("R-01");
    expect(routes.find((r) => r.id === "R-01")?.stops).toEqual([
      "البوابة الرئيسية",
      "كلية الهندسة",
      "ميدان الجيزة",
      "محطة الدقي",
      "مدينة نصر",
    ]);
    expect(updated.find((b) => b.id === "BUS-024")?.driver).toBe("محمود علي");
  });
  it("filters by vehicle and operational status", () => {
    expect(filterBuses(initialBuses, "BUS-024", "active").map((b) => b.id)).toEqual(["BUS-024"]);
    expect(filterBuses(initialBuses, "BUS-024", "maintenance")).toEqual([]);
  });
  it("matches case-insensitively and does not mutate the source collection", () => {
    const source = [...initialBuses];
    expect(filterBuses(source, " bus-024 ").map((b) => b.id)).toEqual(["BUS-024"]);
    expect(source).toEqual(initialBuses);
  });
  it("returns a new collection when assigning a known driver", () => {
    const updated = assignDriver(initialBuses, "BUS-024", "Ù…Ø­Ù…Ø¯ Ø¹Ù„ÙŠ");
    expect(updated).not.toBe(initialBuses);
    expect(updated.find((b) => b.id === "BUS-012")).toEqual(initialBuses[1]);
  });
});

import { changePassengers, occupancyLabel } from "./bustrack-data";
describe("bus occupancy", () => {
  const bus = { id: "X", seats: 2, passengers: 2 } as import("./bustrack-data").BusRecord;
  it("never exceeds seat capacity", () => expect(changePassengers([bus], "X", 1)[0]?.passengers).toBe(2));
  it("frees a seat when a passenger gets off", () => expect(occupancyLabel({ seats: 2, passengers: 1 })).toBe("مقعد واحد فاضي"));
  it("shows full when every seat is taken", () => expect(occupancyLabel(bus)).toBe("كامل العدد"));
  it("never goes below zero", () => expect(changePassengers([{ ...bus, passengers: 0 }], "X", -1)[0]?.passengers).toBe(0));
});
