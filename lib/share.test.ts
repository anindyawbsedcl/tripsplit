import { describe, expect, it } from "vitest";
import { SEED_TRIPS } from "./seed";
import { buildShareUrl, decodeSharedTrip, encodeSharedTrip } from "./share";

describe("shared trip links", () => {
  it("encodes and decodes a trip round-trip", () => {
    const encoded = encodeSharedTrip(SEED_TRIPS[0]);
    const decoded = decodeSharedTrip(encoded);
    expect(decoded).toEqual(SEED_TRIPS[0]);
  });

  it("builds a /share URL and rejects invalid tokens", () => {
    const url = buildShareUrl("https://tripsplit-phi.vercel.app", SEED_TRIPS[0]);
    expect(url.startsWith("https://tripsplit-phi.vercel.app/share?trip=")).toBe(true);
    expect(decodeSharedTrip("not-valid-base64!")).toBeNull();
  });
});
