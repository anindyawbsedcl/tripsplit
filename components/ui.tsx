"use client";

import {
  BedDouble,
  Camera,
  Car,
  Receipt,
  ShoppingBag,
  Utensils,
  X,
} from "lucide-react";
import { useEffect, useId, type ReactNode } from "react";
import { CATEGORY_META, type ExpenseCategory, type Member } from "@/lib/types";

export function Avatar({
  member,
  size = "medium",
}: {
  member: Member;
  size?: "small" | "medium" | "large";
}) {
  return (
    <span
      className={`avatar avatar-${size}`}
      style={{ backgroundColor: member.color }}
      title={member.name}
      aria-label={member.name}
    >
      {member.initials}
    </span>
  );
}

export function AvatarStack({
  members,
  limit = 4,
}: {
  members: Member[];
  limit?: number;
}) {
  const visible = members.slice(0, limit);
  const extra = members.length - visible.length;

  return (
    <span className="avatar-stack" aria-label={`${members.length} trip members`}>
      {visible.map((member) => (
        <Avatar key={member.id} member={member} size="small" />
      ))}
      {extra > 0 ? <span className="avatar avatar-small avatar-extra">+{extra}</span> : null}
    </span>
  );
}

export function CategoryIcon({
  category,
  size = 18,
}: {
  category: ExpenseCategory;
  size?: number;
}) {
  const icons = {
    food: Utensils,
    transport: Car,
    stay: BedDouble,
    sightseeing: Camera,
    shopping: ShoppingBag,
    other: Receipt,
  };
  const Icon = icons[category];
  const meta = CATEGORY_META[category];

  return (
    <span
      className="category-icon"
      style={{ backgroundColor: meta.soft, color: meta.color }}
      aria-hidden="true"
    >
      <Icon size={size} strokeWidth={2} />
    </span>
  );
}

export function Modal({
  title,
  description,
  onClose,
  children,
  size = "medium",
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  size?: "small" | "medium" | "large";
}) {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("modal-open");

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("modal-open");
    };
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <section
        className={`modal modal-${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
      >
        <header className="modal-header">
          <div>
            <h2 id={titleId}>{title}</h2>
            {description ? <p id={descriptionId}>{description}</p> : null}
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </header>
        <div className="modal-body">{children}</div>
      </section>
    </div>
  );
}

export function formatShortDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function formatDateRange(startDate: string, endDate: string): string {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();

  if (sameMonth) {
    return `${start.getDate()}-${end.getDate()} ${new Intl.DateTimeFormat("en", {
      month: "short",
      year: "numeric",
    }).format(end)}`;
  }

  return `${new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: sameYear ? undefined : "numeric",
  }).format(start)} - ${formatShortDate(endDate)}`;
}
