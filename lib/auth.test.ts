import { describe, expect, it } from "vitest";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "./auth";

describe("auth helpers", () => {
  it("hashes and verifies passwords using scrypt", () => {
    const hash = hashPassword("correct-horse-battery");
    expect(verifyPassword("correct-horse-battery", hash)).toBe(true);
    expect(verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("signs and verifies session tokens", () => {
    process.env.AUTH_SECRET = "test-secret-for-vitest";
    const token = signSessionToken({
      userId: "user-1",
      email: "user@example.com",
      name: "Anindya",
    });
    expect(verifySessionToken(token)).toEqual({
      userId: "user-1",
      email: "user@example.com",
      name: "Anindya",
    });
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });
});
