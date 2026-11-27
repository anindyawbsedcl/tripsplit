"use client";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Download,
  Eye,
  ImageDown,
  MapPin,
  Plane,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  calculateBalances,
  calculateSettlement,
  formatMoney,
  totalSpent,
} from "@/lib/finance";
import { exportTripReportPng } from "@/lib/report-png";
import { decodeSharedTrip } from "@/lib/share";
import { CATEGORY_META } from "@/lib/types";
import { Avatar, CategoryIcon, formatDateRange, formatShortDate } from "./ui";

export function SharedTripView() {
  const searchParams = useSearchParams();
  const encoded = searchParams.get("trip") ?? "";
  const trip = decodeSharedTrip(encoded);
  const [notice, setNotice] = useState("");

  if (!trip) {
    return (
      <div className="share-shell">
        <section className="card empty-state">
          <span className="empty-icon">
            <Plane size={30} />
          </span>
          <h2>Invalid or expired share link</h2>
          <p>
            This view-only trip link could not be decoded. Ask the trip
            organizer for a fresh link.
          </p>
          <Link className="button button-primary" href="/">
            <ArrowLeft size={16} /> Open TripSplit
          </Link>
        </section>
      </div>
    );
  }

  const balances = calculateBalances(trip);
  const transfers = calculateSettlement(balances);
  const total = totalSpent(trip);
  const memberById = new Map(trip.members.map((m) => [m.id, m]));
  const sortedExpenses = [...trip.expenses].sort((a, b) =>
    b.expenseDate.localeCompare(a.expenseDate),
  );

  function downloadTripJson() {
    if (!trip) return;
    const blob = new Blob(
      [JSON.stringify({ exportedAt: new Date().toISOString(), trip }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${trip.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("Trip JSON downloaded.");
  }

  async function downloadPng() {
    if (!trip) return;
    await exportTripReportPng(trip);
    setNotice("Trip report PNG downloaded.");
  }

  return (
    <div className="share-shell">
      <div className="share-banner" role="status">
        <div className="share-banner-copy">
          <Eye size={18} />
          <span>
            <strong>View-only shared trip</strong> — no login required. Editing
            is disabled.
          </span>
        </div>
        <div className="share-banner-actions">
          <button
            className="button button-secondary"
            type="button"
            onClick={() => void downloadPng()}
          >
            <ImageDown size={16} /> Export PNG
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={downloadTripJson}
          >
            <Download size={16} /> Export JSON
          </button>
          <Link className="button button-primary" href="/">
            <Plane size={16} /> Open TripSplit
          </Link>
        </div>
      </div>

      {notice ? <p className="share-notice">{notice}</p> : null}

      <section className="hero-banner">
        <div className="hero-copy">
          <span className="hero-pill">
            {trip.status === "archived" ? "Archived trip" : "Shared trip"}
          </span>
          <h1>{trip.name}</h1>
          <div className="hero-meta">
            <span>
              <MapPin size={15} /> {trip.destination}
            </span>
            <span>
              <CalendarDays size={15} />{" "}
              {formatDateRange(trip.startDate, trip.endDate)}
            </span>
          </div>
        </div>
        <div className="hero-stats">
          <div className="hero-stat-card">
            <small>Total spent</small>
            <strong>{formatMoney(total, trip.currency)}</strong>
          </div>
          <div className="hero-stat-card">
            <small>Members · Expenses</small>
            <strong>
              {trip.members.length} · {trip.expenses.length}
            </strong>
          </div>
        </div>
      </section>

      <div className="settlement-grid">
        <section className="card transfer-card">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Settlement plan</span>
              <h2>Who pays whom</h2>
            </div>
          </div>
          <div className="transfer-list">
            {transfers.length === 0 ? (
              <div className="inline-success">
                <CheckCircle2 size={22} />
                <span>
                  <strong>All settled</strong>
                  <small>No payments are needed.</small>
                </span>
              </div>
            ) : (
              transfers.map((transfer) => {
                const from = memberById.get(transfer.fromMemberId);
                const to = memberById.get(transfer.toMemberId);
                const paid = trip.settledTransferIds.includes(transfer.id);
                if (!from || !to) return null;
                return (
                  <article
                    className={paid ? "transfer-row paid" : "transfer-row"}
                    key={transfer.id}
                  >
                    <div className="transfer-people">
                      <Avatar member={from} />
                      <span>
                        <strong>{from.name}</strong>
                        <small>pays</small>
                      </span>
                      <span className="transfer-arrow">
                        <ChevronRight size={18} />
                      </span>
                      <Avatar member={to} />
                      <span>
                        <strong>{to.name}</strong>
                        <small>receives</small>
                      </span>
                    </div>
                    <strong className="transfer-amount">
                      {formatMoney(transfer.amountMinor, trip.currency)}
                    </strong>
                    <span className="share-status-pill">
                      {paid ? "Paid" : "Pending"}
                    </span>
                  </article>
                );
              })
            )}
          </div>
        </section>

        <section className="card balance-card">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Members</span>
              <h2>Balances ({trip.members.length})</h2>
            </div>
          </div>
          <div className="balance-list">
            {balances.map((balance) => {
              const member = memberById.get(balance.memberId);
              if (!member) return null;
              const status =
                balance.netMinor > 0
                  ? "receives"
                  : balance.netMinor < 0
                    ? "owes"
                    : "settled";
              return (
                <div className="balance-row" key={member.id}>
                  <Avatar member={member} />
                  <span>
                    <strong>{member.name}</strong>
                    <small>
                      Paid {formatMoney(balance.paidMinor, trip.currency)} ·
                      Share {formatMoney(balance.owedMinor, trip.currency)}
                    </small>
                  </span>
                  <span className={`balance-value ${status}`}>
                    <small>
                      {status === "receives"
                        ? "gets back"
                        : status === "owes"
                          ? "pays"
                          : "settled"}
                    </small>
                    <strong>
                      {formatMoney(Math.abs(balance.netMinor), trip.currency)}
                    </strong>
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Expense ledger</span>
            <h2>All expenses ({sortedExpenses.length})</h2>
          </div>
        </div>
        {sortedExpenses.length === 0 ? (
          <p className="import-hint">No expenses recorded in this trip.</p>
        ) : (
          <div className="expense-list">
            {sortedExpenses.map((expense) => {
              const payer = memberById.get(expense.paidByMemberId);
              return (
                <article className="expense-row" key={expense.id}>
                  <CategoryIcon category={expense.category} />
                  <div className="expense-main">
                    <strong>{expense.title}</strong>
                    <small>
                      {CATEGORY_META[expense.category].label} ·{" "}
                      {formatShortDate(expense.expenseDate)} · Paid by{" "}
                      {payer?.name ?? "Unknown"}
                    </small>
                  </div>
                  <strong className="expense-amount">
                    {formatMoney(expense.amountMinor, trip.currency)}
                  </strong>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
