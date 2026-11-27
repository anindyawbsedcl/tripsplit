import type { Trip } from "./types";

export interface BackupPayload {
  exportedAt?: string;
  activeTripId?: string;
  trips: Trip[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isValidTrip(value: unknown): value is Trip {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    value.id.trim().length > 0 &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.destination === "string" &&
    typeof value.startDate === "string" &&
    typeof value.endDate === "string" &&
    typeof value.currency === "string" &&
    (value.status === "active" || value.status === "archived") &&
    Array.isArray(value.members) &&
    Array.isArray(value.expenses) &&
    Array.isArray(value.settledTransferIds)
  );
}

export function validateBackupPayload(
  data: unknown,
): { ok: true; payload: BackupPayload } | { ok: false; error: string } {
  if (!isRecord(data)) {
    return { ok: false, error: "Backup file must be a JSON object." };
  }

  // Support single-trip export { trip: Trip } or raw Trip object
  if (isValidTrip(data)) {
    return {
      ok: true,
      payload: {
        activeTripId: data.id,
        trips: [data],
      },
    };
  }

  if ("trip" in data && isValidTrip(data.trip)) {
    return {
      ok: true,
      payload: {
        exportedAt:
          typeof data.exportedAt === "string" ? data.exportedAt : undefined,
        activeTripId: data.trip.id,
        trips: [data.trip],
      },
    };
  }

  if (!Array.isArray(data.trips) || data.trips.length === 0) {
    return { ok: false, error: "Backup file contains no trips." };
  }

  if (!data.trips.every(isValidTrip)) {
    return {
      ok: false,
      error: "One or more trips in the backup file have an invalid format.",
    };
  }

  return {
    ok: true,
    payload: {
      exportedAt: typeof data.exportedAt === "string" ? data.exportedAt : undefined,
      activeTripId:
        typeof data.activeTripId === "string" ? data.activeTripId : undefined,
      trips: data.trips,
    },
  };
}

export function mergeTrips(existing: Trip[], incoming: Trip[]): Trip[] {
  const byId = new Map<string, Trip>(existing.map((trip) => [trip.id, trip]));
  for (const trip of incoming) {
    byId.set(trip.id, trip);
  }
  return Array.from(byId.values());
}
