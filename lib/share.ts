import { isValidTrip } from "./backup";
import type { Trip } from "./types";

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlToBytes(encoded: string): Uint8Array {
  const padded = encoded
    .replaceAll("-", "+")
    .replaceAll("_", "/")
    .padEnd(Math.ceil(encoded.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeSharedTrip(trip: Trip): string {
  const json = JSON.stringify(trip);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeSharedTrip(encoded: string): Trip | null {
  if (!encoded || !encoded.trim()) return null;
  try {
    const bytes = base64UrlToBytes(encoded.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as unknown;
    return isValidTrip(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function buildShareUrl(origin: string, trip: Trip): string {
  return `${origin}/share?trip=${encodeSharedTrip(trip)}`;
}
