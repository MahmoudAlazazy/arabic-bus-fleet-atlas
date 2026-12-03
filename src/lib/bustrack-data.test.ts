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
});
