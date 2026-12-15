import { describe, expect, it } from "vitest";
import { toBusRecord } from "./fleet-api";

// Pure mapping from the API's shape to the row the fleet table draws. Kept in
// its own file so it runs with the default suite; the file that also holds the
// external integration tests is not part of `npm test`.
describe("fleet row mapping", () => {
  it("maps one fleet row without inventing anything", () => {
    const bus = toBusRecord(
      { id: "v1", plate_number: "أ ب ج 1234", capacity: 14, model: "تويوتا كوستر" },
      {
        driver: { id: "d1", full_name: "أحمد محمد علي" },
        vehicle: { id: "v1", plate_number: "أ ب ج 1234", capacity: 14 },
        is_online: true,
        position: { lat: "26.55", lng: 31.69, updated_at: "2026-12-15T03:44:00.197Z" },
        trip: { id: "t1", status: "active", route_code: "R1", route_name: "خط الجامعة" },
      },
      5,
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

  it("marks a bus with no live trip as available, not active", () => {
    const bus = toBusRecord({ id: "v2", plate_number: "د ه و 5678", capacity: 20 });
    expect(bus.status).toBe("available");
    expect(bus.driver).toBe("بدون سائق");
    expect(bus.plate).toBe("د ه و 5678");
  });
});
