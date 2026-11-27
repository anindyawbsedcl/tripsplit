import {
  calculateBalances,
  calculateSettlement,
  formatMoney,
  totalSpent,
} from "./finance";
import { CATEGORY_META, type Trip } from "./types";

const CANVAS_WIDTH = 960;
const PADDING = 40;
const INNER_WIDTH = CANVAS_WIDTH - PADDING * 2;
const SCALE = 2;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

function formatDateLabel(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export async function exportTripReportPng(trip: Trip): Promise<void> {
  const balances = calculateBalances(trip);
  const transfers = calculateSettlement(balances);
  const total = totalSpent(trip);
  const memberById = new Map(trip.members.map((member) => [member.id, member]));
  const sortedExpenses = [...trip.expenses].sort((a, b) =>
    b.expenseDate.localeCompare(a.expenseDate),
  );

  // Compute dynamic layout heights
  const headerHeight = 166;
  const membersRowHeight = 46;
  const membersCardHeight =
    66 + Math.max(1, trip.members.length) * membersRowHeight + 16;

  const transferRowHeight = 48;
  const transfersCardHeight =
    66 + Math.max(1, transfers.length) * transferRowHeight + 16;

  const expenseRowHeight = 44;
  const expensesCardHeight =
    82 + Math.max(1, sortedExpenses.length) * expenseRowHeight + 18;

  const totalHeight =
    PADDING +
    headerHeight +
    24 +
    membersCardHeight +
    24 +
    transfersCardHeight +
    24 +
    expensesCardHeight +
    46;

  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH * SCALE;
  canvas.height = totalHeight * SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context.");
  }

  ctx.scale(SCALE, SCALE);

  // Page background
  ctx.fillStyle = "#f4f8fc";
  ctx.fillRect(0, 0, CANVAS_WIDTH, totalHeight);

  // Header card (blue gradient)
  let y = PADDING;
  const headerGrad = ctx.createLinearGradient(PADDING, y, CANVAS_WIDTH - PADDING, y + headerHeight);
  headerGrad.addColorStop(0, "#0b57d0");
  headerGrad.addColorStop(1, "#1672d4");
  roundRect(ctx, PADDING, y, INNER_WIDTH, headerHeight, 22);
  ctx.fillStyle = headerGrad;
  ctx.fill();

  // Brand pill
  roundRect(ctx, PADDING + 28, y + 24, 118, 28, 14);
  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 12px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("TRIPSPLIT REPORT", PADDING + 39, y + 42);

  // Status badge
  const statusLabel = trip.status === "active" ? "ACTIVE TRIP" : "ARCHIVED";
  roundRect(ctx, CANVAS_WIDTH - PADDING - 124, y + 24, 96, 28, 14);
  ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText(statusLabel, CANVAS_WIDTH - PADDING - 76, y + 42);
  ctx.textAlign = "left";

  // Trip title & subtitle
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 28px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(fitText(ctx, trip.name, INNER_WIDTH - 240), PADDING + 28, y + 86);

  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.font = "500 14px system-ui, -apple-system, Segoe UI, sans-serif";
  const subtitle = `${trip.destination}  ·  ${formatDateLabel(trip.startDate)} – ${formatDateLabel(trip.endDate)}  ·  ${trip.currency}`;
  ctx.fillText(fitText(ctx, subtitle, INNER_WIDTH - 240), PADDING + 28, y + 112);

  // Brief stats row inside header
  const statsY = y + 136;
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.font = "600 14px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(
    `Total spent: ${formatMoney(total, trip.currency)}   ·   Members: ${trip.members.length}   ·   Expenses: ${trip.expenses.length}`,
    PADDING + 28,
    statsY,
  );

  y += headerHeight + 24;

  // Section 1: Members & Balances
  roundRect(ctx, PADDING, y, INNER_WIDTH, membersCardHeight, 20);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#dce6f2";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#0b57d0";
  ctx.font = "700 11px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("MEMBERS & NET BALANCES", PADDING + 26, y + 30);
  ctx.fillStyle = "#10233a";
  ctx.font = "700 18px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(`Trip Members (${trip.members.length})`, PADDING + 26, y + 54);

  let rowY = y + 72;
  if (trip.members.length === 0) {
    ctx.fillStyle = "#66778f";
    ctx.font = "500 14px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText("No members in this trip.", PADDING + 26, rowY + 22);
  } else {
    for (const balance of balances) {
      const member = memberById.get(balance.memberId);
      if (!member) continue;

      // Avatar circle
      ctx.beginPath();
      ctx.arc(PADDING + 40, rowY + 18, 14, 0, Math.PI * 2);
      ctx.fillStyle = member.color;
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 11px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(member.initials, PADDING + 40, rowY + 22);
      ctx.textAlign = "left";

      // Name & role
      ctx.fillStyle = "#10233a";
      ctx.font = "600 14px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(
        fitText(
          ctx,
          `${member.name}${member.role === "admin" ? " (Admin)" : ""}`,
          320,
        ),
        PADDING + 66,
        rowY + 23,
      );

      // Paid amount
      ctx.fillStyle = "#5c6f87";
      ctx.font = "500 13px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(
        `Paid ${formatMoney(balance.paidMinor, trip.currency)}`,
        CANVAS_WIDTH - PADDING - 190,
        rowY + 23,
      );

      // Net balance
      const netText =
        balance.netMinor > 0
          ? `Gets ${formatMoney(balance.netMinor, trip.currency)}`
          : balance.netMinor < 0
            ? `Owes ${formatMoney(Math.abs(balance.netMinor), trip.currency)}`
            : "Settled";
      ctx.fillStyle =
        balance.netMinor > 0
          ? "#12805c"
          : balance.netMinor < 0
            ? "#c94038"
            : "#5c6f87";
      ctx.font = "700 14px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(netText, CANVAS_WIDTH - PADDING - 26, rowY + 23);
      ctx.textAlign = "left";

      // Divider
      ctx.strokeStyle = "#edf2f8";
      ctx.beginPath();
      ctx.moveTo(PADDING + 26, rowY + 42);
      ctx.lineTo(CANVAS_WIDTH - PADDING - 26, rowY + 42);
      ctx.stroke();

      rowY += membersRowHeight;
    }
  }

  y += membersCardHeight + 24;

  // Section 2: Who Pays Whom
  roundRect(ctx, PADDING, y, INNER_WIDTH, transfersCardHeight, 20);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#dce6f2";
  ctx.stroke();

  ctx.fillStyle = "#0b57d0";
  ctx.font = "700 11px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("SETTLEMENT PLAN", PADDING + 26, y + 30);
  ctx.fillStyle = "#10233a";
  ctx.font = "700 18px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("Who Pays Whom", PADDING + 26, y + 54);

  rowY = y + 72;
  if (transfers.length === 0) {
    ctx.fillStyle = "#12805c";
    ctx.font = "600 14px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText("Everyone is settled up — no payments needed.", PADDING + 26, rowY + 24);
  } else {
    for (const transfer of transfers) {
      const from = memberById.get(transfer.fromMemberId)?.name ?? "Unknown";
      const to = memberById.get(transfer.toMemberId)?.name ?? "Unknown";
      const isSettled = trip.settledTransferIds.includes(transfer.id);

      roundRect(ctx, PADDING + 24, rowY + 4, INNER_WIDTH - 48, 38, 10);
      ctx.fillStyle = isSettled ? "#edf9f4" : "#f6f9fd";
      ctx.fill();

      ctx.fillStyle = "#10233a";
      ctx.font = "600 14px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(
        fitText(ctx, `${from}  →  ${to}`, INNER_WIDTH - 260),
        PADDING + 40,
        rowY + 28,
      );

      ctx.textAlign = "right";
      ctx.fillStyle = isSettled ? "#12805c" : "#0b57d0";
      ctx.font = "700 14px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(
        `${formatMoney(transfer.amountMinor, trip.currency)}  ·  ${isSettled ? "Paid" : "Pending"}`,
        CANVAS_WIDTH - PADDING - 40,
        rowY + 28,
      );
      ctx.textAlign = "left";

      rowY += transferRowHeight;
    }
  }

  y += transfersCardHeight + 24;

  // Section 3: All Expenses in Short
  roundRect(ctx, PADDING, y, INNER_WIDTH, expensesCardHeight, 20);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#dce6f2";
  ctx.stroke();

  ctx.fillStyle = "#0b57d0";
  ctx.font = "700 11px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("EXPENSE LEDGER", PADDING + 26, y + 30);
  ctx.fillStyle = "#10233a";
  ctx.font = "700 18px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(
    `All Expenses in Short (${sortedExpenses.length})`,
    PADDING + 26,
    y + 54,
  );

  // Table header
  const colDate = PADDING + 26;
  const colTitle = PADDING + 132;
  const colCategory = PADDING + 440;
  const colPayer = PADDING + 580;
  const colAmount = CANVAS_WIDTH - PADDING - 26;

  ctx.fillStyle = "#66778f";
  ctx.font = "700 11px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("DATE", colDate, y + 78);
  ctx.fillText("TITLE", colTitle, y + 78);
  ctx.fillText("CATEGORY", colCategory, y + 78);
  ctx.fillText("PAID BY", colPayer, y + 78);
  ctx.textAlign = "right";
  ctx.fillText("AMOUNT", colAmount, y + 78);
  ctx.textAlign = "left";

  rowY = y + 90;
  if (sortedExpenses.length === 0) {
    ctx.fillStyle = "#66778f";
    ctx.font = "500 14px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText("No expenses recorded for this trip yet.", colDate, rowY + 24);
  } else {
    for (const expense of sortedExpenses) {
      const payerName = memberById.get(expense.paidByMemberId)?.name ?? "Unknown";
      const categoryLabel = CATEGORY_META[expense.category].label;

      ctx.fillStyle = "#5c6f87";
      ctx.font = "500 13px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(formatDateLabel(expense.expenseDate), colDate, rowY + 24);

      ctx.fillStyle = "#10233a";
      ctx.font = "600 13px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(fitText(ctx, expense.title, 290), colTitle, rowY + 24);

      ctx.fillStyle = "#5c6f87";
      ctx.font = "500 13px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillText(fitText(ctx, categoryLabel, 125), colCategory, rowY + 24);
      ctx.fillText(fitText(ctx, payerName, 145), colPayer, rowY + 24);

      ctx.fillStyle = "#10233a";
      ctx.font = "700 13px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(
        formatMoney(expense.amountMinor, trip.currency),
        colAmount,
        rowY + 24,
      );
      ctx.textAlign = "left";

      ctx.strokeStyle = "#edf2f8";
      ctx.beginPath();
      ctx.moveTo(PADDING + 26, rowY + 40);
      ctx.lineTo(CANVAS_WIDTH - PADDING - 26, rowY + 40);
      ctx.stroke();

      rowY += expenseRowHeight;
    }
  }

  // Footer
  ctx.fillStyle = "#7a8da5";
  ctx.font = "500 12px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(
    `Generated by TripSplit on ${new Date().toLocaleDateString("en", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })}`,
    PADDING,
    totalHeight - 16,
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) {
    throw new Error("Could not generate PNG image.");
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${trip.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-report.png`;
  anchor.click();
  URL.revokeObjectURL(url);
}
