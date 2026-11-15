import type {
  ExpenseCategory,
  MemberBalance,
  SettlementTransfer,
  Trip,
} from "./types";

export function splitEqual(
  amountMinor: number,
  participantIds: string[],
): Record<string, number> {
  if (participantIds.length === 0 || amountMinor < 0) return {};

  const baseShare = Math.floor(amountMinor / participantIds.length);
  let remainder = amountMinor % participantIds.length;

  return participantIds.reduce<Record<string, number>>((shares, id) => {
    shares[id] = baseShare + (remainder > 0 ? 1 : 0);
    remainder = Math.max(0, remainder - 1);
    return shares;
  }, {});
}

export function calculateBalances(trip: Trip): MemberBalance[] {
  const balances = new Map<string, MemberBalance>(
    trip.members.map((member) => [
      member.id,
      { memberId: member.id, paidMinor: 0, owedMinor: 0, netMinor: 0 },
    ]),
  );

  for (const expense of trip.expenses) {
    const payer = balances.get(expense.paidByMemberId);
    if (payer) payer.paidMinor += expense.amountMinor;

    for (const [memberId, share] of Object.entries(expense.shares)) {
      const balance = balances.get(memberId);
      if (balance) balance.owedMinor += share;
    }
  }

  return trip.members.map((member) => {
    const balance = balances.get(member.id)!;
    return {
      ...balance,
      netMinor: balance.paidMinor - balance.owedMinor,
    };
  });
}

export function calculateSettlement(
  balances: MemberBalance[],
): SettlementTransfer[] {
  const creditors = balances
    .filter((balance) => balance.netMinor > 0)
    .map((balance) => ({
      memberId: balance.memberId,
      remaining: balance.netMinor,
    }))
    .sort(
      (a, b) =>
        b.remaining - a.remaining || a.memberId.localeCompare(b.memberId),
    );

  const debtors = balances
    .filter((balance) => balance.netMinor < 0)
    .map((balance) => ({
      memberId: balance.memberId,
      remaining: Math.abs(balance.netMinor),
    }))
    .sort(
      (a, b) =>
        b.remaining - a.remaining || a.memberId.localeCompare(b.memberId),
    );

  const transfers: SettlementTransfer[] = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amountMinor = Math.min(debtor.remaining, creditor.remaining);

    if (amountMinor > 0) {
      transfers.push({
        id: `${debtor.memberId}:${creditor.memberId}:${amountMinor}`,
        fromMemberId: debtor.memberId,
        toMemberId: creditor.memberId,
        amountMinor,
      });
    }

    debtor.remaining -= amountMinor;
    creditor.remaining -= amountMinor;

    if (debtor.remaining === 0) debtorIndex += 1;
    if (creditor.remaining === 0) creditorIndex += 1;
  }

  return transfers;
}

export function moneyToMinor(value: string): number | null {
  const normalized = value.trim();
  if (!/^\d+(?:\.\d{0,2})?$/.test(normalized)) return null;

  const [whole, fraction = ""] = normalized.split(".");
  const result = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

  return Number.isSafeInteger(result) && result > 0 ? result : null;
}

export function minorToInput(amountMinor: number): string {
  return (amountMinor / 100).toFixed(2).replace(/\.00$/, "");
}

export function formatMoney(amountMinor: number, currency: string): string {
  const locale = currency === "INR" ? "en-IN" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100);
}

export function totalSpent(trip: Trip): number {
  return trip.expenses.reduce(
    (total, expense) => total + expense.amountMinor,
    0,
  );
}

export function totalsByCategory(
  trip: Trip,
): Record<ExpenseCategory, number> {
  const totals: Record<ExpenseCategory, number> = {
    food: 0,
    transport: 0,
    stay: 0,
    sightseeing: 0,
    shopping: 0,
    other: 0,
  };

  for (const expense of trip.expenses) {
    totals[expense.category] += expense.amountMinor;
  }

  return totals;
}
