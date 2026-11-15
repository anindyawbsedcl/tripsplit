import { splitEqual } from "./finance";
import type {
  Expense,
  ExpenseCategory,
  Member,
  Trip,
} from "./types";

const MEMBER_COLORS = [
  "#087f8c",
  "#2563c9",
  "#e46d45",
  "#8b4cc3",
  "#cf3d71",
  "#31885b",
];

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function makeMembers(prefix: string, names: string[]): Member[] {
  return names.map((name, index) => ({
    id: `${prefix}-member-${index + 1}`,
    name,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
    initials: initials(name),
    color: MEMBER_COLORS[index % MEMBER_COLORS.length],
    role: index === 0 ? "admin" : "member",
  }));
}

function equalExpense(
  id: string,
  title: string,
  category: ExpenseCategory,
  amountMinor: number,
  paidByMemberId: string,
  participantIds: string[],
  expenseDate: string,
  note?: string,
): Expense {
  return {
    id,
    title,
    category,
    amountMinor,
    currency: "INR",
    paidByMemberId,
    participantIds,
    shares: splitEqual(amountMinor, participantIds),
    splitType: "equal",
    expenseDate,
    note,
  };
}

const goaMembers = makeMembers("goa", [
  "Anindya",
  "Arpan",
  "Arindam",
  "Adity",
  "Udita",
]);
const goaIds = goaMembers.map((member) => member.id);

const andamanMembers = makeMembers("andaman", [
  "Anindya",
  "Meera",
  "Kabir",
  "Riya",
  "Dev",
]);
const andamanIds = andamanMembers.map((member) => member.id);

const sikkimMembers = makeMembers("sikkim", [
  "Anindya",
  "Tara",
  "Rohan",
  "Maya",
]);
const sikkimIds = sikkimMembers.map((member) => member.id);

const puriMembers = makeMembers("puri", [
  "Anindya",
  "Isha",
  "Neel",
  "Sara",
  "Om",
  "Diya",
]);
const puriIds = puriMembers.map((member) => member.id);

export const SEED_TRIPS: Trip[] = [
  {
    id: "goa-trip-2026",
    name: "Goa Trip 2026",
    destination: "Goa, India",
    startDate: "2026-02-10",
    endDate: "2026-02-15",
    currency: "INR",
    cover: "/covers/goa.svg",
    status: "active",
    members: goaMembers,
    expenses: [
      equalExpense(
        "goa-expense-1",
        "Lunch at Peyala",
        "food",
        105000,
        goaIds[0],
        goaIds,
        "2026-02-12",
        "First lunch by the beach",
      ),
      equalExpense(
        "goa-expense-2",
        "Local Site Tour",
        "sightseeing",
        200000,
        goaIds[2],
        goaIds,
        "2026-02-13",
      ),
      equalExpense(
        "goa-expense-3",
        "Ferry Tickets",
        "transport",
        75000,
        goaIds[1],
        goaIds,
        "2026-02-14",
      ),
      equalExpense(
        "goa-expense-4",
        "Beach House",
        "stay",
        150000,
        goaIds[0],
        goaIds,
        "2026-02-10",
      ),
      equalExpense(
        "goa-expense-5",
        "Market Finds",
        "shopping",
        45000,
        goaIds[4],
        goaIds,
        "2026-02-15",
      ),
    ],
    settledTransferIds: [],
  },
  {
    id: "andaman-trip-2026",
    name: "Andaman Trip",
    destination: "Havelock Island",
    startDate: "2026-01-12",
    endDate: "2026-01-18",
    currency: "INR",
    cover: "/covers/goa.svg",
    status: "active",
    members: andamanMembers,
    expenses: [
      equalExpense(
        "andaman-expense-1",
        "Island Resort",
        "stay",
        7200000,
        andamanIds[0],
        andamanIds,
        "2026-01-12",
      ),
      equalExpense(
        "andaman-expense-2",
        "Scuba Session",
        "sightseeing",
        2750000,
        andamanIds[2],
        andamanIds,
        "2026-01-15",
      ),
      equalExpense(
        "andaman-expense-3",
        "Ferry Passes",
        "transport",
        1080000,
        andamanIds[3],
        andamanIds,
        "2026-01-13",
      ),
    ],
    settledTransferIds: [],
  },
  {
    id: "sikkim-drive-2026",
    name: "Sikkim Drive",
    destination: "Gangtok, Sikkim",
    startDate: "2026-03-20",
    endDate: "2026-03-25",
    currency: "INR",
    cover: "/covers/sikkim.svg",
    status: "active",
    members: sikkimMembers,
    expenses: [
      equalExpense(
        "sikkim-expense-1",
        "Mountain Lodge",
        "stay",
        3600000,
        sikkimIds[1],
        sikkimIds,
        "2026-03-20",
      ),
      equalExpense(
        "sikkim-expense-2",
        "Shared Cab",
        "transport",
        1680000,
        sikkimIds[0],
        sikkimIds,
        "2026-03-21",
      ),
      equalExpense(
        "sikkim-expense-3",
        "Lake Permits",
        "sightseeing",
        640000,
        sikkimIds[3],
        sikkimIds,
        "2026-03-22",
      ),
    ],
    settledTransferIds: [],
  },
  {
    id: "puri-weekend-2026",
    name: "Puri Weekend",
    destination: "Puri, Odisha",
    startDate: "2026-05-10",
    endDate: "2026-05-12",
    currency: "INR",
    cover: "/covers/puri.svg",
    status: "active",
    members: puriMembers,
    expenses: [
      equalExpense(
        "puri-expense-1",
        "Train Tickets",
        "transport",
        960000,
        puriIds[0],
        puriIds,
        "2026-05-10",
      ),
      equalExpense(
        "puri-expense-2",
        "Sea View Rooms",
        "stay",
        1080000,
        puriIds[4],
        puriIds,
        "2026-05-10",
      ),
      equalExpense(
        "puri-expense-3",
        "Dinner by the Sea",
        "food",
        420000,
        puriIds[2],
        puriIds,
        "2026-05-11",
      ),
    ],
    settledTransferIds: [],
  },
];

export function createSeedTrips(): Trip[] {
  return JSON.parse(JSON.stringify(SEED_TRIPS)) as Trip[];
}
