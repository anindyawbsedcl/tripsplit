import { describe, expect, it } from "vitest";
import { mergeTrips, validateBackupPayload } from "./backup";
import { SEED_TRIPS } from "./seed";

describe("validateBackupPayload", () => {
  it("accepts a valid exported backup object", () => {
    const result = validateBackupPayload({
      exportedAt: "2026-11-27T00:00:00.000Z",
      activeTripId: SEED_TRIPS[0].id,
      trips: [SEED_TRIPS[0]],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.payload.trips).toHaveLength(1);
      expect(result.payload.activeTripId).toBe(SEED_TRIPS[0].id);
    }
  });

  it("accepts a single-trip JSON export", () => {
    const result = validateBackupPayload({
      exportedAt: "2026-11-27T00:00:00.000Z",
      trip: SEED_TRIPS[0],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.payload.trips).toHaveLength(1);
      expect(result.payload.activeTripId).toBe(SEED_TRIPS[0].id);
    }
  });

  it("rejects empty or malformed backups", () => {
    expect(validateBackupPayload(null).ok).toBe(false);
    expect(validateBackupPayload({ trips: [] }).ok).toBe(false);
    expect(validateBackupPayload({ trips: [{ id: "" }] }).ok).toBe(false);
  });
});

describe("mergeTrips", () => {
  it("updates matching trips and appends new ones", () => {
    const existing = [SEED_TRIPS[0], SEED_TRIPS[1]];
    const updatedFirst = { ...SEED_TRIPS[0], name: "Updated Goa" };
    const merged = mergeTrips(existing, [updatedFirst, SEED_TRIPS[2]]);

    expect(merged).toHaveLength(3);
    expect(merged.find((trip) => trip.id === SEED_TRIPS[0].id)?.name).toBe(
      "Updated Goa",
    );
    expect(merged.some((trip) => trip.id === SEED_TRIPS[2].id)).toBe(true);
  });
});
