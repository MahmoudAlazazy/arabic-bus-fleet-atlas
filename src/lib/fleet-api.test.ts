import { describe, expect, it } from "vitest";
import { signInAsAdmin } from "./api-client";
import { loadFleet, loadRoutes, toBusRecord } from "./fleet-api";

// Drives the dashboard's own data layer against the deployed API, the same way
// the two apps are tested: real responses, real types.
describe("fleet api against the live API", () => {
  it("maps one fleet row without inventing anything", () => {
    const bus = toBusRecord(
      {
        driver: { id: "d1", full_name: "أحمد محمد علي" },
        vehicle: { id: "v1", plate_number: "أ ب ج 1234", capacity: 14 },
        is_online: true,
        position: { lat: "26.55", lng: 31.69, stale: true },
        trip: { id: "t1", seats_taken: 5, route: { code: "R1", name: "خط الجامعة" } },
      },
      0,
    );
    expect(bus.plate).toBe("أ ب ج 1234");
    expect(bus.driver).toBe("أحمد محمد علي");
    expect(bus.route).toBe("R1");
    expect(bus.status).toBe("active");
    expect(bus.seats).toBe(14);
    expect(bus.passengers).toBe(5);
    expect(bus.lat).toBeCloseTo(26.55);
    expect(bus.lng).toBeCloseTo(31.69);
  });

  it("signs the admin in and loads the fleet and the counters", async () => {
    await signInAsAdmin("admin@wasalni.local", "Wasalni!2026");
    const snapshot = await loadFleet();
    expect(Array.isArray(snapshot.buses)).toBe(true);
    expect(snapshot.buses.length).toBeGreaterThan(0);
    const first = snapshot.buses[0]!;
    expect(first.plate).not.toBe("");
    expect(first.driver).not.toBe("");
    expect(typeof first.lat).toBe("number");
    expect(snapshot.metrics.drivers).toBeGreaterThan(0);
  }, 30000);

  it("loads the routes the admin manages", async () => {
    await signInAsAdmin("admin@wasalni.local", "Wasalni!2026");
    const routes = await loadRoutes();
    expect(routes.length).toBeGreaterThan(0);
    expect(routes[0]!.name).not.toBe("");
  }, 30000);
});
