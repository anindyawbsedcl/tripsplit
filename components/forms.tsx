"use client";

import { Check, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  minorToInput,
  moneyToMinor,
  splitEqual,
} from "@/lib/finance";
import {
  CATEGORY_META,
  CURRENCY_OPTIONS,
  type Expense,
  type ExpenseCategory,
  type ExpenseItem,
  type Member,
  type SplitType,
  type Trip,
} from "@/lib/types";
import { Avatar, CategoryIcon, Modal } from "./ui";

const COVER_OPTIONS = [
  { value: "/covers/goa.svg", label: "Coast" },
  { value: "/covers/sikkim.svg", label: "Mountains" },
  { value: "/covers/puri.svg", label: "Heritage" },
];

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function parseNonNegativeMoney(value: string): number | null {
  const normalized = value.trim();
  if (!/^\d+(?:\.\d{0,2})?$/.test(normalized)) return null;

  const [whole, fraction = ""] = normalized.split(".");
  const result = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(result) && result >= 0 ? result : null;
}

export interface TripFormValue {
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  currency: string;
  cover: string;
}

export function TripFormModal({
  trip,
  onClose,
  onSave,
}: {
  trip?: Trip;
  onClose: () => void;
  onSave: (value: TripFormValue) => void;
}) {
  const [name, setName] = useState(trip?.name ?? "");
  const [destination, setDestination] = useState(trip?.destination ?? "");
  const [startDate, setStartDate] = useState(trip?.startDate ?? today());
  const [endDate, setEndDate] = useState(trip?.endDate ?? today());
  const [currency, setCurrency] = useState(trip?.currency ?? "INR");
  const [cover, setCover] = useState(trip?.cover ?? COVER_OPTIONS[0].value);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !destination.trim()) {
      setError("Add a trip name and destination.");
      return;
    }
    if (!startDate || !endDate || endDate < startDate) {
      setError("The end date must be on or after the start date.");
      return;
    }

    onSave({
      name: name.trim(),
      destination: destination.trim(),
      startDate,
      endDate,
      currency,
      cover,
    });
  }

  return (
    <Modal
      title={trip ? "Edit trip" : "Create a new trip"}
      description="Set the basics now. You can change them any time."
      onClose={onClose}
    >
      <form className="form-stack" onSubmit={submit}>
        <label className="field">
          <span>Trip name</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Summer in Goa"
            maxLength={60}
          />
        </label>

        <label className="field">
          <span>Destination</span>
          <input
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="Goa, India"
            maxLength={80}
          />
        </label>

        <div className="form-grid-2">
          <label className="field">
            <span>Start date</span>
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>
          <label className="field">
            <span>End date</span>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span>Default currency</span>
          <select value={currency} onChange={(event) => setCurrency(event.target.value)}>
            {CURRENCY_OPTIONS.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="cover-picker">
          <legend>Trip cover</legend>
          <div className="cover-options">
            {COVER_OPTIONS.map((option) => (
              <button
                key={option.value}
                className={cover === option.value ? "cover-option selected" : "cover-option"}
                type="button"
                onClick={() => setCover(option.value)}
                aria-pressed={cover === option.value}
              >
                <span
                  className="cover-option-image"
                  style={{ backgroundImage: `url(${option.value})` }}
                />
                <span>{option.label}</span>
                {cover === option.value ? <Check size={16} /> : null}
              </button>
            ))}
          </div>
        </fieldset>

        {error ? <p className="form-error" role="alert">{error}</p> : null}

        <div className="modal-actions">
          <button className="button button-secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="button button-primary" type="submit">
            {trip ? "Save changes" : "Create trip"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function MemberFormModal({
  member,
  onClose,
  onSave,
}: {
  member?: Member;
  onClose: () => void;
  onSave: (value: { name: string; email?: string }) => void;
}) {
  const [name, setName] = useState(member?.name ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Enter the member's name.");
      return;
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address or leave it blank.");
      return;
    }
    onSave({ name: name.trim(), email: email.trim() || undefined });
  }

  return (
    <Modal
      title={member ? "Edit member" : "Add a trip member"}
      description="Manual members can share costs without creating an account."
      onClose={onClose}
      size="small"
    >
      <form className="form-stack" onSubmit={submit}>
        <label className="field">
          <span>Name</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Member name"
            maxLength={50}
          />
        </label>
        <label className="field">
          <span>Email <small>Optional</small></span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
          />
        </label>
        {error ? <p className="form-error" role="alert">{error}</p> : null}
        <div className="modal-actions">
          <button className="button button-secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="button button-primary" type="submit">
            {member ? "Save member" : "Add member"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

interface EditableItem {
  id: string;
  description: string;
  amount: string;
  participantId: string;
}

export function ExpenseFormModal({
  trip,
  expense,
  onClose,
  onSave,
}: {
  trip: Trip;
  expense?: Expense;
  onClose: () => void;
  onSave: (expense: Expense) => void;
}) {
  const allMemberIds = trip.members.map((member) => member.id);
  const [title, setTitle] = useState(expense?.title ?? "");
  const [category, setCategory] = useState<ExpenseCategory>(expense?.category ?? "food");
  const [amount, setAmount] = useState(
    expense ? minorToInput(expense.amountMinor) : "",
  );
  const [paidByMemberId, setPaidByMemberId] = useState(
    expense?.paidByMemberId ?? allMemberIds[0] ?? "",
  );
  const [participantIds, setParticipantIds] = useState<string[]>(
    expense?.participantIds.length ? expense.participantIds : allMemberIds,
  );
  const [splitType, setSplitType] = useState<SplitType>(expense?.splitType ?? "equal");
  const [customShares, setCustomShares] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      allMemberIds.map((id) => [
        id,
        expense?.shares[id] !== undefined ? minorToInput(expense.shares[id]) : "",
      ]),
    ),
  );
  const [items, setItems] = useState<EditableItem[]>(() => {
    if (expense?.items?.length) {
      return expense.items.map((item) => ({
        id: item.id,
        description: item.description,
        amount: minorToInput(item.amountMinor),
        participantId: item.participantIds[0] ?? allMemberIds[0] ?? "",
      }));
    }
    return [
      {
        id: createId("draft-item"),
        description: "",
        amount: "",
        participantId: allMemberIds[0] ?? "",
      },
    ];
  });
  const [expenseDate, setExpenseDate] = useState(expense?.expenseDate ?? today());
  const [note, setNote] = useState(expense?.note ?? "");
  const [error, setError] = useState("");

  function selectSplitType(next: SplitType) {
    setSplitType(next);
    if (next === "custom" && participantIds.every((id) => !customShares[id])) {
      const amountMinor = moneyToMinor(amount);
      if (amountMinor) {
        const equal = splitEqual(amountMinor, participantIds);
        setCustomShares(
          Object.fromEntries(
            allMemberIds.map((id) => [id, equal[id] !== undefined ? minorToInput(equal[id]) : ""]),
          ),
        );
      }
    }
  }

  function toggleParticipant(memberId: string) {
    setParticipantIds((current) => {
      if (current.includes(memberId)) {
        return current.length === 1 ? current : current.filter((id) => id !== memberId);
      }
      return [...current, memberId];
    });
  }

  function divideCustomEqually() {
    const amountMinor = moneyToMinor(amount);
    if (!amountMinor) {
      setError("Enter a valid total before dividing it.");
      return;
    }
    const equal = splitEqual(amountMinor, participantIds);
    setCustomShares((current) => ({
      ...current,
      ...Object.fromEntries(
        participantIds.map((id) => [id, minorToInput(equal[id])]),
      ),
    }));
    setError("");
  }

  function updateItem(id: string, patch: Partial<EditableItem>) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amountMinor = moneyToMinor(amount);

    if (!title.trim()) {
      setError("Enter an expense title.");
      return;
    }
    if (!amountMinor) {
      setError("Enter a positive amount with no more than two decimal places.");
      return;
    }
    if (!trip.members.some((member) => member.id === paidByMemberId)) {
      setError("Choose a trip member who paid.");
      return;
    }

    let shares: Record<string, number> = {};
    let savedParticipantIds = participantIds;
    let savedItems: ExpenseItem[] | undefined;

    if (splitType === "equal") {
      if (participantIds.length === 0) {
        setError("Choose at least one participant.");
        return;
      }
      shares = splitEqual(amountMinor, participantIds);
    }

    if (splitType === "custom") {
      const entries = participantIds.map((id) => [id, parseNonNegativeMoney(customShares[id] ?? "")] as const);
      if (entries.some(([, share]) => share === null)) {
        setError("Enter a valid share for every selected participant.");
        return;
      }
      shares = Object.fromEntries(entries) as Record<string, number>;
      const shareTotal = Object.values(shares).reduce((total, share) => total + share, 0);
      if (shareTotal !== amountMinor) {
        setError(
          `Custom shares total ${minorToInput(shareTotal)}, but the expense is ${minorToInput(amountMinor)}.`,
        );
        return;
      }
    }

    if (splitType === "item") {
      const parsedItems = items.map((item) => ({
        ...item,
        amountMinor: moneyToMinor(item.amount),
      }));
      if (
        parsedItems.some(
          (item) => !item.description.trim() || !item.amountMinor || !item.participantId,
        )
      ) {
        setError("Complete the description, amount, and member for every item.");
        return;
      }
      const itemTotal = parsedItems.reduce(
        (total, item) => total + (item.amountMinor ?? 0),
        0,
      );
      if (itemTotal !== amountMinor) {
        setError(
          `Items total ${minorToInput(itemTotal)}, but the expense is ${minorToInput(amountMinor)}.`,
        );
        return;
      }
      shares = parsedItems.reduce<Record<string, number>>((result, item) => {
        result[item.participantId] =
          (result[item.participantId] ?? 0) + (item.amountMinor ?? 0);
        return result;
      }, {});
      savedParticipantIds = Object.keys(shares);
      savedItems = parsedItems.map((item) => ({
        id: item.id.startsWith("draft-") ? createId("item") : item.id,
        description: item.description.trim(),
        amountMinor: item.amountMinor!,
        participantIds: [item.participantId],
      }));
    }

    onSave({
      id: expense?.id ?? createId("expense"),
      title: title.trim(),
      category,
      amountMinor,
      currency: trip.currency,
      paidByMemberId,
      participantIds: savedParticipantIds,
      shares,
      splitType,
      expenseDate,
      note: note.trim() || undefined,
      items: savedItems,
    });
  }

  return (
    <Modal
      title={expense ? "Edit expense" : "Add an expense"}
      description="Record who paid and how this cost should be shared."
      onClose={onClose}
      size="large"
    >
      <form className="form-stack expense-form" onSubmit={submit}>
        <div className="form-grid-2">
          <label className="field field-wide-mobile">
            <span>Expense title</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Lunch at the beach"
              maxLength={80}
            />
          </label>
          <label className="field amount-field">
            <span>Total amount</span>
            <span className="input-with-prefix">
              <strong>{trip.currency}</strong>
              <input
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
              />
            </span>
          </label>
        </div>

        <fieldset className="category-picker">
          <legend>Category</legend>
          <div className="category-options">
            {(Object.keys(CATEGORY_META) as ExpenseCategory[]).map((value) => (
              <button
                key={value}
                className={category === value ? "category-option selected" : "category-option"}
                type="button"
                onClick={() => setCategory(value)}
                aria-pressed={category === value}
              >
                <CategoryIcon category={value} />
                <span>{CATEGORY_META[value].label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="form-grid-2">
          <label className="field">
            <span>Paid by</span>
            <select
              value={paidByMemberId}
              onChange={(event) => setPaidByMemberId(event.target.value)}
            >
              {trip.members.map((member) => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Expense date</span>
            <input
              type="date"
              value={expenseDate}
              onChange={(event) => setExpenseDate(event.target.value)}
            />
          </label>
        </div>

        <fieldset className="split-section">
          <legend>Split type</legend>
          <div className="segmented-control" role="group" aria-label="Split type">
            {(["equal", "custom", "item"] as SplitType[]).map((value) => (
              <button
                key={value}
                className={splitType === value ? "selected" : ""}
                type="button"
                onClick={() => selectSplitType(value)}
                aria-pressed={splitType === value}
              >
                {value === "item" ? "By item" : value[0].toUpperCase() + value.slice(1)}
              </button>
            ))}
          </div>
        </fieldset>

        {splitType !== "item" ? (
          <fieldset className="participants-section">
            <div className="fieldset-heading">
              <legend>Participants</legend>
              <span>{participantIds.length} selected</span>
            </div>
            <div className="participant-grid">
              {trip.members.map((member) => {
                const selected = participantIds.includes(member.id);
                return (
                  <button
                    key={member.id}
                    className={selected ? "participant-chip selected" : "participant-chip"}
                    type="button"
                    onClick={() => toggleParticipant(member.id)}
                    aria-pressed={selected}
                  >
                    <Avatar member={member} size="small" />
                    <span>{member.name}</span>
                    <span className="participant-check"><Check size={14} /></span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ) : null}

        {splitType === "custom" ? (
          <section className="custom-shares">
            <div className="section-heading compact">
              <div>
                <h3>Individual shares</h3>
                <p>Shares must match the total exactly.</p>
              </div>
              <button className="text-button" type="button" onClick={divideCustomEqually}>
                Divide equally
              </button>
            </div>
            <div className="share-list">
              {trip.members
                .filter((member) => participantIds.includes(member.id))
                .map((member) => (
                  <label key={member.id} className="share-row">
                    <span><Avatar member={member} size="small" /> {member.name}</span>
                    <span className="input-with-prefix compact-input">
                      <strong>{trip.currency}</strong>
                      <input
                        inputMode="decimal"
                        value={customShares[member.id] ?? ""}
                        onChange={(event) =>
                          setCustomShares((current) => ({
                            ...current,
                            [member.id]: event.target.value,
                          }))
                        }
                        aria-label={`${member.name} share`}
                        placeholder="0.00"
                      />
                    </span>
                  </label>
                ))}
            </div>
          </section>
        ) : null}

        {splitType === "item" ? (
          <section className="item-split-section">
            <div className="section-heading compact">
              <div>
                <h3>Assign line items</h3>
                <p>Each line item is assigned to one member.</p>
              </div>
              <button
                className="text-button"
                type="button"
                onClick={() =>
                  setItems((current) => [
                    ...current,
                    {
                      id: createId("draft-item"),
                      description: "",
                      amount: "",
                      participantId: allMemberIds[0] ?? "",
                    },
                  ])
                }
              >
                <Plus size={16} /> Add item
              </button>
            </div>
            <div className="item-list">
              {items.map((item, index) => (
                <div className="item-row" key={item.id}>
                  <input
                    value={item.description}
                    onChange={(event) => updateItem(item.id, { description: event.target.value })}
                    placeholder={`Item ${index + 1}`}
                    aria-label={`Item ${index + 1} description`}
                  />
                  <input
                    className="item-amount"
                    inputMode="decimal"
                    value={item.amount}
                    onChange={(event) => updateItem(item.id, { amount: event.target.value })}
                    placeholder="0.00"
                    aria-label={`Item ${index + 1} amount`}
                  />
                  <select
                    value={item.participantId}
                    onChange={(event) => updateItem(item.id, { participantId: event.target.value })}
                    aria-label={`Member for item ${index + 1}`}
                  >
                    {trip.members.map((member) => (
                      <option key={member.id} value={member.id}>{member.name}</option>
                    ))}
                  </select>
                  <button
                    className="icon-button icon-button-danger"
                    type="button"
                    onClick={() =>
                      setItems((current) =>
                        current.length === 1 ? current : current.filter((entry) => entry.id !== item.id),
                      )
                    }
                    disabled={items.length === 1}
                    aria-label={`Remove item ${index + 1}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <label className="field">
          <span>Note <small>Optional</small></span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Add a location, receipt note, or helpful detail"
            rows={3}
            maxLength={300}
          />
        </label>

        {error ? <p className="form-error" role="alert">{error}</p> : null}

        <div className="modal-actions sticky-actions">
          <button className="button button-secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="button button-primary" type="submit">
            {expense ? "Save changes" : "Save expense"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export interface AuthUserSummary {
  userId: string;
  email: string;
  name: string;
}

export function AuthModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (user: AuthUserSummary, mode: "login" | "register") => void;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (mode === "register" && !name.trim()) {
      setError("Enter your display name.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? { email: email.trim(), password }
            : { name: name.trim(), email: email.trim(), password },
        ),
      });
      const data = (await response.json()) as {
        user?: AuthUserSummary;
        error?: string;
      };
      if (!response.ok || !data.user) {
        setError(data.error ?? "Authentication failed.");
        return;
      }
      onSuccess(data.user, mode);
    } catch {
      setError("Could not reach the server. Check your connection.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      title={mode === "login" ? "Sign in to TripSplit" : "Create your account"}
      description="Sync your trips across devices and keep a server backup."
      onClose={onClose}
      size="small"
    >
      <div className="auth-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          className={mode === "login" ? "auth-tab active" : "auth-tab"}
          onClick={() => {
            setMode("login");
            setError("");
          }}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          className={mode === "register" ? "auth-tab active" : "auth-tab"}
          onClick={() => {
            setMode("register");
            setError("");
          }}
        >
          Create account
        </button>
      </div>

      <form className="form-stack" onSubmit={submit}>
        {mode === "register" ? (
          <label className="field">
            <span>Display name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Anindya"
              maxLength={60}
              autoComplete="name"
            />
          </label>
        ) : null}

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 6 characters"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
        </label>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="modal-actions">
          <button
            className="button button-secondary"
            type="button"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            className="button button-primary"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function ImportBackupModal({
  tripCount,
  expenseCount,
  exportedAt,
  onClose,
  onConfirm,
}: {
  tripCount: number;
  expenseCount: number;
  exportedAt?: string;
  onClose: () => void;
  onConfirm: (strategy: "merge" | "replace") => void;
}) {
  return (
    <Modal
      title="Import local backup"
      description="Choose how to bring these trips into your workspace."
      onClose={onClose}
      size="small"
    >
      <div className="form-stack">
        <div className="import-summary">
          <strong>
            {tripCount} trip{tripCount === 1 ? "" : "s"} · {expenseCount} expense
            {expenseCount === 1 ? "" : "s"}
          </strong>
          {exportedAt ? (
            <small>
              Exported {new Date(exportedAt).toLocaleString()}
            </small>
          ) : null}
        </div>
        <p className="import-hint">
          <strong>Merge</strong> adds new trips and updates matching trip IDs while keeping your other trips.{" "}
          <strong>Replace</strong> overwrites all trips currently on this device.
        </p>
        <div className="modal-actions">
          <button
            className="button button-secondary"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => onConfirm("replace")}
          >
            Replace all
          </button>
          <button
            className="button button-primary"
            type="button"
            onClick={() => onConfirm("merge")}
          >
            Merge trips
          </button>
        </div>
      </div>
    </Modal>
  );
}
