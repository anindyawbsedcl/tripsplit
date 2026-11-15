export const CATEGORY_META = {
  food: { label: "Food", color: "#18ad86", soft: "#def8ef" },
  transport: { label: "Transport", color: "#2f8fe6", soft: "#e2f1ff" },
  stay: { label: "Stay", color: "#f4b63f", soft: "#fff2d5" },
  sightseeing: { label: "Sightseeing", color: "#ff745f", soft: "#ffebe7" },
  shopping: { label: "Shopping", color: "#9a61df", soft: "#f0e7fb" },
  other: { label: "Other", color: "#66778f", soft: "#eaf0f6" },
} as const;

export const CURRENCY_OPTIONS = [
  { code: "INR", label: "Indian Rupee (INR)" },
  { code: "USD", label: "US Dollar (USD)" },
  { code: "EUR", label: "Euro (EUR)" },
  { code: "GBP", label: "British Pound (GBP)" },
  { code: "AUD", label: "Australian Dollar (AUD)" },
] as const;

export type ExpenseCategory = keyof typeof CATEGORY_META;
export type SplitType = "equal" | "custom" | "item";
export type AppView =
  | "overview"
  | "trips"
  | "members"
  | "expenses"
  | "settlement"
  | "reports"
  | "settings";

export interface Member {
  id: string;
  name: string;
  email?: string;
  initials: string;
  color: string;
  role: "admin" | "member";
}

export interface ExpenseItem {
  id: string;
  description: string;
  amountMinor: number;
  participantIds: string[];
}

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amountMinor: number;
  currency: string;
  paidByMemberId: string;
  participantIds: string[];
  shares: Record<string, number>;
  splitType: SplitType;
  expenseDate: string;
  note?: string;
  items?: ExpenseItem[];
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  currency: string;
  cover: string;
  status: "active" | "archived";
  members: Member[];
  expenses: Expense[];
  settledTransferIds: string[];
}

export interface MemberBalance {
  memberId: string;
  paidMinor: number;
  owedMinor: number;
  netMinor: number;
}

export interface SettlementTransfer {
  id: string;
  fromMemberId: string;
  toMemberId: string;
  amountMinor: number;
}
