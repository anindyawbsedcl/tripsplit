import { describe, expect, it } from "vitest";
import {
  calculateBalances,
  calculateSettlement,
  moneyToMinor,
  splitEqual,
} from "./finance";
import type { Trip } from "./types";

describe("splitEqual", () => {
  it("distributes leftover minor units deterministically", () => {
    expect(splitEqual(100, ["a", "b", "c"])).toEqual({
      a: 34,
      b: 33,
      c: 33,
    });
  });
});

describe("moneyToMinor", () => {
  it("parses valid decimal currency without floating point drift", () => {
    expect(moneyToMinor("1050.25")).toBe(105025);
    expect(moneyToMinor("0.01")).toBe(1);
    expect(moneyToMinor("0")).toBeNull();
    expect(moneyToMinor("12.999")).toBeNull();
  });
});

describe("settlement", () => {
  const trip: Trip = {
    id: "trip",
    name: "Test",
    destination: "Test",
    startDate: "2026-01-01",
    endDate: "2026-01-02",
    currency: "INR",
    cover: "",
    status: "active",
    members: [
      { id: "a", name: "A", initials: "A", color: "#000", role: "admin" },
      { id: "b", name: "B", initials: "B", color: "#000", role: "member" },
      { id: "c", name: "C", initials: "C", color: "#000", role: "member" },
    ],
    expenses: [
      {
        id: "expense",
        title: "Dinner",
        category: "food",
        amountMinor: 30000,
        currency: "INR",
        paidByMemberId: "a",
        participantIds: ["a", "b", "c"],
        shares: { a: 10000, b: 10000, c: 10000 },
        splitType: "equal",
        expenseDate: "2026-01-01",
      },
    ],
    settledTransferIds: [],
  };

  it("calculates net balances and a deterministic plan", () => {
    const balances = calculateBalances(trip);
    expect(balances.map((balance) => balance.netMinor)).toEqual([
      20000, -10000, -10000,
    ]);
    expect(calculateSettlement(balances)).toEqual([
      {
        id: "b:a:10000",
        fromMemberId: "b",
        toMemberId: "a",
        amountMinor: 10000,
      },
      {
        id: "c:a:10000",
        fromMemberId: "c",
        toMemberId: "a",
        amountMinor: 10000,
      },
    ]);
  });
});
