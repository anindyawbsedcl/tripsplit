"use client";

import {
  Archive,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Cloud,
  Download,
  HandCoins,
  House,
  Info,
  MapPin,
  Menu,
  Pencil,
  Plane,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserPlus,
  Users,
  WalletCards,
  WifiOff,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  calculateBalances,
  calculateSettlement,
  formatMoney,
  totalSpent,
  totalsByCategory,
} from "@/lib/finance";
import { createSeedTrips } from "@/lib/seed";
import {
  CATEGORY_META,
  type AppView,
  type Expense,
  type ExpenseCategory,
  type Member,
  type Trip,
} from "@/lib/types";
import {
  ExpenseFormModal,
  MemberFormModal,
  TripFormModal,
  type TripFormValue,
} from "./forms";
import {
  Avatar,
  AvatarStack,
  CategoryIcon,
  formatDateRange,
  formatShortDate,
} from "./ui";

const STORAGE_KEY = "tripsplit-state-v1";
const MEMBER_COLORS = ["#087f8c", "#2563c9", "#e46d45", "#8b4cc3", "#cf3d71", "#31885b"];

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface NavigationItem {
  id: AppView;
  label: string;
  icon: LucideIcon;
}

const NAVIGATION: NavigationItem[] = [
  { id: "overview", label: "Overview", icon: House },
  { id: "trips", label: "Trips", icon: Plane },
  { id: "members", label: "Members", icon: Users },
  { id: "expenses", label: "Expenses", icon: Receipt },
  { id: "settlement", label: "Settlement", icon: HandCoins },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

const BOTTOM_NAVIGATION = NAVIGATION.filter((item) =>
  ["overview", "trips", "expenses", "settlement", "reports"].includes(item.id),
);

function memberInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function TripSplitApp() {
  const [trips, setTrips] = useState<Trip[]>(createSeedTrips);
  const [activeTripId, setActiveTripId] = useState("goa-trip-2026");
  const [view, setView] = useState<AppView>("overview");
  const [hydrated, setHydrated] = useState(false);
  const [tripFormOpen, setTripFormOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | undefined>();
  const [memberFormOpen, setMemberFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | undefined>();
  const [expenseFormOpen, setExpenseFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [online, setOnline] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [standalone, setStandalone] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as { trips?: Trip[]; activeTripId?: string };
          if (Array.isArray(parsed.trips) && parsed.trips.length > 0) {
            setTrips(parsed.trips);
            if (parsed.activeTripId && parsed.trips.some((trip) => trip.id === parsed.activeTripId)) {
              setActiveTripId(parsed.activeTripId);
            }
          }
        }
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }

      const viewFromUrl = new URLSearchParams(window.location.search).get("view");
      if (NAVIGATION.some((item) => item.id === viewFromUrl)) {
        setView(viewFromUrl as AppView);
      }
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ trips, activeTripId }),
    );
  }, [activeTripId, hydrated, trips]);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setStandalone(true);
      setInstallPrompt(null);
      setToast("TripSplit is installed and ready from your home screen.");
    };

    const initialStateTimer = window.setTimeout(() => {
      setOnline(navigator.onLine);
      setStandalone(window.matchMedia("(display-mode: standalone)").matches);
    }, 0);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    return () => {
      window.clearTimeout(initialStateTimer);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const activeTrip = trips.find((trip) => trip.id === activeTripId) ?? trips[0];
  if (!activeTrip) return null;

  function showToast(message: string) {
    setToast(message);
  }

  function navigate(nextView: AppView) {
    setView(nextView);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateTrip(tripId: string, updater: (trip: Trip) => Trip) {
    setTrips((current) =>
      current.map((trip) => (trip.id === tripId ? updater(trip) : trip)),
    );
  }

  function openTripForm(trip?: Trip) {
    setEditingTrip(trip);
    setTripFormOpen(true);
  }

  function saveTrip(value: TripFormValue) {
    if (editingTrip) {
      updateTrip(editingTrip.id, (trip) => ({
        ...trip,
        ...value,
        expenses: trip.expenses.map((expense) => ({
          ...expense,
          currency: value.currency,
        })),
      }));
      showToast("Trip details updated.");
    } else {
      const id = createId("trip");
      const admin: Member = {
        id: createId("member"),
        name: "Anindya",
        email: "anindya@example.com",
        initials: "AN",
        color: MEMBER_COLORS[0],
        role: "admin",
      };
      const trip: Trip = {
        id,
        ...value,
        status: "active",
        members: [admin],
        expenses: [],
        settledTransferIds: [],
      };
      setTrips((current) => [trip, ...current]);
      setActiveTripId(id);
      setView("overview");
      showToast("Trip created. Add your travel group next.");
    }
    setTripFormOpen(false);
    setEditingTrip(undefined);
  }

  function openMemberForm(member?: Member) {
    if (activeTrip.status === "archived") {
      showToast("Reopen this trip before changing members.");
      return;
    }
    setEditingMember(member);
    setMemberFormOpen(true);
  }

  function saveMember(value: { name: string; email?: string }) {
    updateTrip(activeTrip.id, (trip) => {
      if (editingMember) {
        return {
          ...trip,
          members: trip.members.map((member) =>
            member.id === editingMember.id
              ? { ...member, ...value, initials: memberInitials(value.name) }
              : member,
          ),
        };
      }

      const member: Member = {
        id: createId("member"),
        name: value.name,
        email: value.email,
        initials: memberInitials(value.name),
        color: MEMBER_COLORS[trip.members.length % MEMBER_COLORS.length],
        role: "member",
      };
      return { ...trip, members: [...trip.members, member] };
    });
    showToast(editingMember ? "Member updated." : "Member added to the trip.");
    setMemberFormOpen(false);
    setEditingMember(undefined);
  }

  function deleteMember(member: Member) {
    if (member.role === "admin") {
      showToast("The trip admin cannot be removed.");
      return;
    }
    const hasFinancialActivity = activeTrip.expenses.some(
      (expense) =>
        expense.paidByMemberId === member.id || expense.shares[member.id] !== undefined,
    );
    if (hasFinancialActivity) {
      showToast("This member has expenses and cannot be removed yet.");
      return;
    }
    if (!window.confirm(`Remove ${member.name} from this trip?`)) return;
    updateTrip(activeTrip.id, (trip) => ({
      ...trip,
      members: trip.members.filter((entry) => entry.id !== member.id),
    }));
    showToast("Member removed.");
  }

  function openExpenseForm(expense?: Expense) {
    if (activeTrip.status === "archived") {
      showToast("Reopen this trip before changing expenses.");
      return;
    }
    if (activeTrip.members.length === 0) {
      showToast("Add at least one member before creating an expense.");
      return;
    }
    setEditingExpense(expense);
    setExpenseFormOpen(true);
  }

  function saveExpense(expense: Expense) {
    updateTrip(activeTrip.id, (trip) => {
      const exists = trip.expenses.some((entry) => entry.id === expense.id);
      return {
        ...trip,
        expenses: exists
          ? trip.expenses.map((entry) => (entry.id === expense.id ? expense : entry))
          : [expense, ...trip.expenses],
        settledTransferIds: [],
      };
    });
    showToast(editingExpense ? "Expense updated and balances recalculated." : "Expense added and split calculated.");
    setExpenseFormOpen(false);
    setEditingExpense(undefined);
  }

  function deleteExpense(expense: Expense) {
    if (activeTrip.status === "archived") {
      showToast("Reopen this trip before changing expenses.");
      return;
    }
    if (!window.confirm(`Delete “${expense.title}”? Balances will be recalculated.`)) return;
    updateTrip(activeTrip.id, (trip) => ({
      ...trip,
      expenses: trip.expenses.filter((entry) => entry.id !== expense.id),
      settledTransferIds: [],
    }));
    showToast("Expense deleted and balances recalculated.");
  }

  function toggleTransfer(transferId: string) {
    updateTrip(activeTrip.id, (trip) => ({
      ...trip,
      settledTransferIds: trip.settledTransferIds.includes(transferId)
        ? trip.settledTransferIds.filter((id) => id !== transferId)
        : [...trip.settledTransferIds, transferId],
    }));
  }

  function simplifySettlement() {
    const validIds = new Set(
      calculateSettlement(calculateBalances(activeTrip)).map((transfer) => transfer.id),
    );
    updateTrip(activeTrip.id, (trip) => ({
      ...trip,
      settledTransferIds: trip.settledTransferIds.filter((id) => validIds.has(id)),
    }));
    showToast("Settlement plan recalculated from current expenses.");
  }

  function toggleArchive() {
    updateTrip(activeTrip.id, (trip) => ({
      ...trip,
      status: trip.status === "active" ? "archived" : "active",
    }));
    showToast(activeTrip.status === "active" ? "Trip archived as read-only." : "Trip reopened.");
  }

  function resetDemo() {
    if (!window.confirm("Reset all local changes and restore the sample trips?")) return;
    const freshTrips = createSeedTrips();
    setTrips(freshTrips);
    setActiveTripId(freshTrips[0].id);
    setView("overview");
    showToast("Sample trips restored.");
  }

  function exportBackup() {
    downloadFile(
      "tripsplit-backup.json",
      JSON.stringify({ exportedAt: new Date().toISOString(), trips }, null, 2),
      "application/json",
    );
    showToast("Backup downloaded to this device.");
  }

  function exportCsv() {
    const memberName = (id: string) =>
      activeTrip.members.find((member) => member.id === id)?.name ?? "Unknown";
    const rows = [
      ["Date", "Title", "Category", "Amount", "Currency", "Paid by", "Split type"],
      ...activeTrip.expenses.map((expense) => [
        expense.expenseDate,
        expense.title,
        CATEGORY_META[expense.category].label,
        (expense.amountMinor / 100).toFixed(2),
        activeTrip.currency,
        memberName(expense.paidByMemberId),
        expense.splitType,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");
    downloadFile(`${activeTrip.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-expenses.csv`, csv, "text/csv");
    showToast("Expense report downloaded.");
  }

  async function installApp() {
    if (standalone) {
      showToast("TripSplit is already installed.");
      return;
    }
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstallPrompt(null);
      }
      return;
    }
    navigate("settings");
    showToast("On Android Chrome, open the browser menu and choose “Install app”.");
  }

  function openTrip(tripId: string) {
    setActiveTripId(tripId);
    navigate("overview");
  }

  return (
    <div className="app-shell">
      <Sidebar
        view={view}
        onNavigate={navigate}
        onInstall={installApp}
        installed={standalone}
      />

      {mobileMenuOpen ? (
        <div className="mobile-drawer-backdrop" onMouseDown={() => setMobileMenuOpen(false)}>
          <div className="mobile-drawer" onMouseDown={(event) => event.stopPropagation()}>
            <button
              className="icon-button drawer-close"
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              <X size={21} />
            </button>
            <Sidebar
              view={view}
              onNavigate={navigate}
              onInstall={installApp}
              installed={standalone}
              mobile
            />
          </div>
        </div>
      ) : null}

      <div className="app-content">
        <TopBar
          trips={trips}
          activeTrip={activeTrip}
          onTripChange={(id) => setActiveTripId(id)}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onAddExpense={() => openExpenseForm()}
          onNotify={() => showToast("You are all caught up.")}
        />

        {!online ? (
          <div className="offline-banner" role="status">
            <WifiOff size={16} /> You are offline. Changes will stay on this device.
          </div>
        ) : null}

        <main className="page-content">
          {view === "overview" ? (
            <DashboardScreen
              trip={activeTrip}
              onNavigate={navigate}
              onEditTrip={() => openTripForm(activeTrip)}
              onAddExpense={() => openExpenseForm()}
              onAddMember={() => openMemberForm()}
            />
          ) : null}
          {view === "trips" ? (
            <TripsScreen
              trips={trips}
              activeTripId={activeTrip.id}
              onOpenTrip={openTrip}
              onCreateTrip={() => openTripForm()}
            />
          ) : null}
          {view === "members" ? (
            <MembersScreen
              trip={activeTrip}
              onAddMember={() => openMemberForm()}
              onEditMember={openMemberForm}
              onDeleteMember={deleteMember}
            />
          ) : null}
          {view === "expenses" ? (
            <ExpensesScreen
              trip={activeTrip}
              onAddExpense={() => openExpenseForm()}
              onEditExpense={openExpenseForm}
              onDeleteExpense={deleteExpense}
            />
          ) : null}
          {view === "settlement" ? (
            <SettlementScreen
              trip={activeTrip}
              onToggleTransfer={toggleTransfer}
              onSimplify={simplifySettlement}
              onAddExpense={() => openExpenseForm()}
            />
          ) : null}
          {view === "reports" ? (
            <ReportsScreen trip={activeTrip} onExport={exportCsv} />
          ) : null}
          {view === "settings" ? (
            <SettingsScreen
              trip={activeTrip}
              installed={standalone}
              installAvailable={Boolean(installPrompt)}
              onInstall={installApp}
              onEditTrip={() => openTripForm(activeTrip)}
              onToggleArchive={toggleArchive}
              onExportBackup={exportBackup}
              onReset={resetDemo}
            />
          ) : null}
        </main>

        <BottomNavigation view={view} onNavigate={navigate} />
      </div>

      {tripFormOpen ? (
        <TripFormModal
          trip={editingTrip}
          onClose={() => {
            setTripFormOpen(false);
            setEditingTrip(undefined);
          }}
          onSave={saveTrip}
        />
      ) : null}

      {memberFormOpen ? (
        <MemberFormModal
          member={editingMember}
          onClose={() => {
            setMemberFormOpen(false);
            setEditingMember(undefined);
          }}
          onSave={saveMember}
        />
      ) : null}

      {expenseFormOpen ? (
        <ExpenseFormModal
          trip={activeTrip}
          expense={editingExpense}
          onClose={() => {
            setExpenseFormOpen(false);
            setEditingExpense(undefined);
          }}
          onSave={saveExpense}
        />
      ) : null}

      {toast ? (
        <div className="toast" role="status">
          <CheckCircle2 size={19} />
          <span>{toast}</span>
          <button type="button" onClick={() => setToast("")} aria-label="Dismiss message">
            <X size={16} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Sidebar({
  view,
  onNavigate,
  onInstall,
  installed,
  mobile = false,
}: {
  view: AppView;
  onNavigate: (view: AppView) => void;
  onInstall: () => void;
  installed: boolean;
  mobile?: boolean;
}) {
  return (
    <aside className={mobile ? "sidebar sidebar-mobile" : "sidebar"}>
      <button className="brand" type="button" onClick={() => onNavigate("overview")}>
        <span className="brand-mark"><Plane size={22} /></span>
        <span>TripSplit</span>
      </button>

      <nav className="sidebar-nav" aria-label="Main navigation">
        <p className="nav-label">Workspace</p>
        {NAVIGATION.slice(0, 6).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={view === item.id ? "nav-item active" : "nav-item"}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={view === item.id ? "page" : undefined}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </button>
          );
        })}
        <p className="nav-label nav-label-spaced">Account</p>
        <button
          className={view === "settings" ? "nav-item active" : "nav-item"}
          type="button"
          onClick={() => onNavigate("settings")}
          aria-current={view === "settings" ? "page" : undefined}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>
      </nav>

      <div className="sidebar-spacer" />
      <button className="install-card" type="button" onClick={onInstall}>
        <span className="install-icon"><Smartphone size={20} /></span>
        <span>
          <strong>{installed ? "App installed" : "Install TripSplit"}</strong>
          <small>{installed ? "Ready for quick access" : "Use it like an Android app"}</small>
        </span>
        <ChevronRight size={17} />
      </button>
      <div className="sidebar-profile">
        <Avatar
          member={{ id: "profile", name: "Anindya", initials: "AN", color: "#087f8c", role: "admin" }}
        />
        <span><strong>Anindya</strong><small>Trip organizer</small></span>
      </div>
    </aside>
  );
}

function TopBar({
  trips,
  activeTrip,
  onTripChange,
  onOpenMenu,
  onAddExpense,
  onNotify,
}: {
  trips: Trip[];
  activeTrip: Trip;
  onTripChange: (id: string) => void;
  onOpenMenu: () => void;
  onAddExpense: () => void;
  onNotify: () => void;
}) {
  return (
    <header className="topbar">
      <button className="icon-button mobile-menu-button" type="button" onClick={onOpenMenu} aria-label="Open menu">
        <Menu size={22} />
      </button>
      <label className="trip-switcher">
        <span className="trip-switcher-mark"><MapPin size={17} /></span>
        <span className="trip-switcher-copy">
          <small>Active trip</small>
          <span>{activeTrip.name}</span>
        </span>
        <select value={activeTrip.id} onChange={(event) => onTripChange(event.target.value)} aria-label="Switch active trip">
          {trips.map((trip) => (
            <option value={trip.id} key={trip.id}>{trip.name}</option>
          ))}
        </select>
        <ChevronDown size={17} />
      </label>

      <div className="topbar-actions">
        <button className="button button-primary topbar-add" type="button" onClick={onAddExpense} disabled={activeTrip.status === "archived"}>
          <Plus size={18} /> <span>Add expense</span>
        </button>
        <button className="icon-button notification-button" type="button" onClick={onNotify} aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot" />
        </button>
        <Avatar
          member={{ id: "profile", name: "Anindya", initials: "AN", color: "#087f8c", role: "admin" }}
        />
      </div>
    </header>
  );
}

function BottomNavigation({
  view,
  onNavigate,
}: {
  view: AppView;
  onNavigate: (view: AppView) => void;
}) {
  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      {BOTTOM_NAVIGATION.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            className={view === item.id ? "active" : ""}
            onClick={() => onNavigate(item.id)}
            aria-current={view === item.id ? "page" : undefined}
          >
            <Icon size={20} />
            <span>{item.id === "settlement" ? "Settle" : item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function DashboardScreen({
  trip,
  onNavigate,
  onEditTrip,
  onAddExpense,
  onAddMember,
}: {
  trip: Trip;
  onNavigate: (view: AppView) => void;
  onEditTrip: () => void;
  onAddExpense: () => void;
  onAddMember: () => void;
}) {
  const total = totalSpent(trip);
  const transfers = calculateSettlement(calculateBalances(trip));
  const unsettled = transfers
    .filter((transfer) => !trip.settledTransferIds.includes(transfer.id))
    .reduce((sum, transfer) => sum + transfer.amountMinor, 0);
  const recent = [...trip.expenses]
    .sort((a, b) => b.expenseDate.localeCompare(a.expenseDate))
    .slice(0, 4);

  return (
    <div className="screen dashboard-screen">
      {trip.status === "archived" ? (
        <div className="read-only-banner"><Archive size={17} /> This trip is archived and read-only.</div>
      ) : null}
      <section
        className="trip-hero"
        style={{ backgroundImage: `linear-gradient(90deg, rgba(4, 35, 75, .88), rgba(5, 43, 78, .18)), url(${trip.cover})` }}
      >
        <div className="trip-hero-copy">
          <span className="eyebrow"><MapPin size={14} /> {trip.destination}</span>
          <h1>{trip.name}</h1>
          <p><CalendarDays size={16} /> {formatDateRange(trip.startDate, trip.endDate)}</p>
          <div className="hero-members"><AvatarStack members={trip.members} /><span>{trip.members.length} members</span></div>
        </div>
        <button className="button button-light" type="button" onClick={onEditTrip}>
          <Pencil size={16} /> Edit trip
        </button>
      </section>

      <nav className="trip-tabs" aria-label="Trip sections">
        {(["overview", "members", "expenses", "settlement", "reports"] as AppView[]).map((tab) => (
          <button
            key={tab}
            className={tab === "overview" ? "active" : ""}
            type="button"
            onClick={() => onNavigate(tab)}
          >
            {tab[0].toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>

      <section className="stat-grid" aria-label="Trip summary">
        <StatCard label="Total expense" value={formatMoney(total, trip.currency)} icon={BarChart3} tone="blue" />
        <StatCard label="Expenses recorded" value={String(trip.expenses.length)} icon={Receipt} tone="green" />
        <StatCard label="Unsettled amount" value={formatMoney(unsettled, trip.currency)} icon={WalletCards} tone="amber" />
      </section>

      {trip.expenses.length === 0 ? (
        <OnboardingCard onAddMember={onAddMember} onAddExpense={onAddExpense} memberCount={trip.members.length} />
      ) : (
        <div className="dashboard-grid">
          <section className="card recent-card">
            <div className="section-heading">
              <div><span className="section-kicker">Latest activity</span><h2>Recent expenses</h2></div>
              <button className="text-button" type="button" onClick={() => onNavigate("expenses")}>View all <ChevronRight size={16} /></button>
            </div>
            <div className="expense-list compact-list">
              {recent.map((expense) => {
                const payer = trip.members.find((member) => member.id === expense.paidByMemberId);
                return (
                  <div className="expense-row" key={expense.id}>
                    <CategoryIcon category={expense.category} />
                    <div className="expense-main"><strong>{expense.title}</strong><span>{CATEGORY_META[expense.category].label} · {formatShortDate(expense.expenseDate)}</span></div>
                    <div className="expense-payer"><span>Paid by</span><strong>{payer?.name ?? "Unknown"}</strong></div>
                    <strong className="expense-amount">{formatMoney(expense.amountMinor, trip.currency)}</strong>
                  </div>
                );
              })}
            </div>
            <button className="button button-secondary full-width-button" type="button" onClick={onAddExpense} disabled={trip.status === "archived"}>
              <Plus size={17} /> Add another expense
            </button>
          </section>

          <section className="card category-card">
            <div className="section-heading"><div><span className="section-kicker">Budget view</span><h2>Expense by category</h2></div></div>
            <CategoryDonut trip={trip} />
          </section>
        </div>
      )}

      <section className="quick-actions-card">
        <div><span className="section-kicker">Keep the trip moving</span><h2>Quick actions</h2><p>Add a person, record a cost, or see who should pay whom.</p></div>
        <div className="quick-actions">
          <button type="button" onClick={onAddMember} disabled={trip.status === "archived"}><UserPlus size={20} /><span><strong>Add member</strong><small>Grow the group</small></span></button>
          <button type="button" onClick={onAddExpense} disabled={trip.status === "archived"}><Receipt size={20} /><span><strong>Add expense</strong><small>Split a new cost</small></span></button>
          <button type="button" onClick={() => onNavigate("settlement")}><HandCoins size={20} /><span><strong>View settlement</strong><small>See who pays whom</small></span></button>
        </div>
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  tone: "blue" | "green" | "amber";
}) {
  return (
    <article className="stat-card">
      <div><span>{label}</span><strong>{value}</strong></div>
      <span className={`stat-icon stat-icon-${tone}`}><Icon size={22} /></span>
    </article>
  );
}

function OnboardingCard({
  onAddMember,
  onAddExpense,
  memberCount,
}: {
  onAddMember: () => void;
  onAddExpense: () => void;
  memberCount: number;
}) {
  return (
    <section className="onboarding-card">
      <div className="onboarding-art"><Plane size={37} /></div>
      <div><span className="section-kicker">Your trip is ready</span><h2>Start the shared travel fund</h2><p>Bring in your group, add the first expense, and TripSplit will calculate fair balances automatically.</p></div>
      <div className="onboarding-steps">
        <button type="button" onClick={onAddMember} className={memberCount > 1 ? "complete" : ""}><span>{memberCount > 1 ? <Check size={16} /> : "1"}</span><strong>Add members</strong></button>
        <button type="button" onClick={onAddExpense}><span>2</span><strong>Add first expense</strong></button>
        <span><span>3</span><strong>Review settlement</strong></span>
      </div>
    </section>
  );
}

function TripsScreen({
  trips,
  activeTripId,
  onOpenTrip,
  onCreateTrip,
}: {
  trips: Trip[];
  activeTripId: string;
  onOpenTrip: (id: string) => void;
  onCreateTrip: () => void;
}) {
  return (
    <div className="screen">
      <PageHeading
        kicker="Every journey in one place"
        title="Your trips"
        description="Pick up where you left off or start planning a new adventure."
        action={<button className="button button-primary" type="button" onClick={onCreateTrip}><Plus size={18} /> Create trip</button>}
      />
      <div className="trip-card-grid">
        {trips.map((trip) => {
          const transfers = calculateSettlement(calculateBalances(trip));
          const completed = transfers.filter((transfer) => trip.settledTransferIds.includes(transfer.id)).length;
          const settled = trip.expenses.length > 0 && (transfers.length === 0 || completed === transfers.length);
          return (
            <article className={trip.id === activeTripId ? "trip-card active" : "trip-card"} key={trip.id}>
              <button className="trip-card-open" type="button" onClick={() => onOpenTrip(trip.id)} aria-label={`Open ${trip.name}`}>
                <span className="trip-card-cover" style={{ backgroundImage: `url(${trip.cover})` }}>
                  {trip.id === activeTripId ? <span className="active-trip-badge">Active trip</span> : null}
                  {trip.status === "archived" ? <span className="archived-trip-badge"><Archive size={13} /> Archived</span> : null}
                </span>
                <span className="trip-card-body">
                  <span className="trip-card-title"><span><strong>{trip.name}</strong><small><MapPin size={13} /> {trip.destination}</small></span><ChevronRight size={20} /></span>
                  <span className="trip-card-date"><CalendarDays size={15} /> {formatDateRange(trip.startDate, trip.endDate)}</span>
                  <span className="trip-card-meta">
                    <span><AvatarStack members={trip.members} limit={3} /><small>{trip.members.length} members</small></span>
                    <span><small>Total spent</small><strong>{formatMoney(totalSpent(trip), trip.currency)}</strong></span>
                  </span>
                  <span className={settled ? "trip-status settled" : "trip-status open"}>
                    <span>{settled ? <CheckCircle2 size={14} /> : <CircleDollarSign size={14} />}{settled ? "Settled" : trip.expenses.length ? `${transfers.length - completed} payments left` : "No expenses yet"}</span>
                    <small>{trip.expenses.length} expenses</small>
                  </span>
                </span>
              </button>
            </article>
          );
        })}
        <button className="create-trip-card" type="button" onClick={onCreateTrip}>
          <span><Plus size={25} /></span><strong>Plan another trip</strong><small>New destination, same simple splitting</small>
        </button>
      </div>
    </div>
  );
}

function MembersScreen({
  trip,
  onAddMember,
  onEditMember,
  onDeleteMember,
}: {
  trip: Trip;
  onAddMember: () => void;
  onEditMember: (member: Member) => void;
  onDeleteMember: (member: Member) => void;
}) {
  const balances = calculateBalances(trip);
  const balanceByMember = new Map(balances.map((balance) => [balance.memberId, balance]));

  return (
    <div className="screen">
      <PageHeading
        kicker={`${trip.name} · ${trip.members.length} travelers`}
        title="Trip members"
        description="See what each person paid, owes, and should receive."
        action={<button className="button button-primary" type="button" onClick={onAddMember} disabled={trip.status === "archived"}><UserPlus size={18} /> Add member</button>}
      />
      <section className="card member-table-card">
        <div className="member-table-header"><span>Member</span><span>Paid</span><span>Share</span><span>Net balance</span><span className="sr-only">Actions</span></div>
        <div className="member-list">
          {trip.members.map((member) => {
            const balance = balanceByMember.get(member.id)!;
            const status = balance.netMinor > 0 ? "receives" : balance.netMinor < 0 ? "owes" : "settled";
            return (
              <div className="member-row" key={member.id}>
                <div className="member-identity"><Avatar member={member} size="large" /><span><strong>{member.name}</strong><small>{member.role === "admin" ? "Trip admin" : member.email ?? "Trip member"}</small></span>{member.role === "admin" ? <span className="admin-badge">Admin</span> : null}</div>
                <span className="member-metric"><small>Paid</small><strong>{formatMoney(balance.paidMinor, trip.currency)}</strong></span>
                <span className="member-metric"><small>Share</small><strong>{formatMoney(balance.owedMinor, trip.currency)}</strong></span>
                <span className={`balance-pill ${status}`}><small>{status === "receives" ? "Gets back" : status === "owes" ? "Needs to pay" : "All clear"}</small><strong>{formatMoney(Math.abs(balance.netMinor), trip.currency)}</strong></span>
                <span className="row-actions">
                  <button className="icon-button" type="button" onClick={() => onEditMember(member)} disabled={trip.status === "archived"} aria-label={`Edit ${member.name}`}><Pencil size={17} /></button>
                  <button className="icon-button icon-button-danger" type="button" onClick={() => onDeleteMember(member)} disabled={trip.status === "archived" || member.role === "admin"} aria-label={`Remove ${member.name}`}><Trash2 size={17} /></button>
                </span>
              </div>
            );
          })}
        </div>
      </section>
      <aside className="info-callout"><Info size={19} /><div><strong>Why can’t I remove someone?</strong><p>Members with recorded payments or shares stay attached to preserve the trip’s financial history.</p></div></aside>
    </div>
  );
}

function ExpensesScreen({
  trip,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
}: {
  trip: Trip;
  onAddExpense: () => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expense: Expense) => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ExpenseCategory | "all">("all");
  const filtered = [...trip.expenses]
    .filter((expense) =>
      expense.title.toLowerCase().includes(search.trim().toLowerCase()),
    )
    .filter((expense) => category === "all" || expense.category === category)
    .sort((a, b) => b.expenseDate.localeCompare(a.expenseDate));
  const grouped = filtered.reduce<Map<string, Expense[]>>((result, expense) => {
    const current = result.get(expense.expenseDate) ?? [];
    current.push(expense);
    result.set(expense.expenseDate, current);
    return result;
  }, new Map());

  return (
    <div className="screen">
      <PageHeading
        kicker={`${trip.name} · ${trip.expenses.length} expenses`}
        title="Shared expenses"
        description="Search, review, and update every cost from the trip."
        action={<button className="button button-primary" type="button" onClick={onAddExpense} disabled={trip.status === "archived"}><Plus size={18} /> Add expense</button>}
      />
      <section className="expense-toolbar card">
        <label className="search-field"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search expenses" aria-label="Search expenses" /></label>
        <label className="filter-field"><span>Category</span><select value={category} onChange={(event) => setCategory(event.target.value as ExpenseCategory | "all")}><option value="all">All categories</option>{(Object.keys(CATEGORY_META) as ExpenseCategory[]).map((value) => <option value={value} key={value}>{CATEGORY_META[value].label}</option>)}</select></label>
        <div className="toolbar-total"><span>Showing {filtered.length}</span><strong>{formatMoney(filtered.reduce((sum, expense) => sum + expense.amountMinor, 0), trip.currency)}</strong></div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState icon={Receipt} title={trip.expenses.length ? "No expenses match" : "No expenses yet"} description={trip.expenses.length ? "Try a different search or category filter." : "Add the first shared cost and TripSplit will calculate everyone’s share."} action={trip.expenses.length ? undefined : <button className="button button-primary" type="button" onClick={onAddExpense}><Plus size={18} /> Add first expense</button>} />
      ) : (
        <div className="expense-groups">
          {Array.from(grouped.entries()).map(([date, expenses]) => (
            <section className="expense-group" key={date}>
              <div className="expense-group-heading"><h2>{formatShortDate(date)}</h2><span>{formatMoney(expenses.reduce((sum, expense) => sum + expense.amountMinor, 0), trip.currency)}</span></div>
              <div className="card expense-group-card">
                {expenses.map((expense) => {
                  const payer = trip.members.find((member) => member.id === expense.paidByMemberId);
                  const participants = expense.participantIds
                    .map((id) => trip.members.find((member) => member.id === id))
                    .filter((member): member is Member => member !== undefined);
                  return (
                    <article className="expense-detail-row" key={expense.id}>
                      <CategoryIcon category={expense.category} size={20} />
                      <div className="expense-detail-copy"><strong>{expense.title}</strong><span>{CATEGORY_META[expense.category].label} · {expense.splitType === "item" ? "By item" : `${expense.splitType[0].toUpperCase()}${expense.splitType.slice(1)} split`}</span></div>
                      <div className="expense-paid-by">{payer ? <Avatar member={payer} size="small" /> : null}<span><small>Paid by</small><strong>{payer?.name ?? "Unknown"}</strong></span></div>
                      <div className="expense-participants"><AvatarStack members={participants} limit={3} /><small>{participants.length} sharing</small></div>
                      <strong className="expense-detail-amount">{formatMoney(expense.amountMinor, trip.currency)}</strong>
                      <div className="row-actions"><button className="icon-button" type="button" onClick={() => onEditExpense(expense)} disabled={trip.status === "archived"} aria-label={`Edit ${expense.title}`}><Pencil size={17} /></button><button className="icon-button icon-button-danger" type="button" onClick={() => onDeleteExpense(expense)} disabled={trip.status === "archived"} aria-label={`Delete ${expense.title}`}><Trash2 size={17} /></button></div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function SettlementScreen({
  trip,
  onToggleTransfer,
  onSimplify,
  onAddExpense,
}: {
  trip: Trip;
  onToggleTransfer: (id: string) => void;
  onSimplify: () => void;
  onAddExpense: () => void;
}) {
  const balances = calculateBalances(trip);
  const transfers = calculateSettlement(balances);
  const completed = transfers.filter((transfer) => trip.settledTransferIds.includes(transfer.id));
  const pending = transfers.filter((transfer) => !trip.settledTransferIds.includes(transfer.id));
  const outstanding = pending.reduce((sum, transfer) => sum + transfer.amountMinor, 0);
  const memberById = new Map(trip.members.map((member) => [member.id, member]));
  const allSettled = trip.expenses.length > 0 && pending.length === 0;

  if (trip.expenses.length === 0) {
    return (
      <div className="screen">
        <PageHeading kicker={trip.name} title="Settlement" description="Payment suggestions appear after the first shared expense." />
        <EmptyState icon={HandCoins} title="Nothing to settle yet" description="Record a shared expense first. TripSplit will then minimize the payments needed to balance the group." action={<button className="button button-primary" type="button" onClick={onAddExpense}><Plus size={18} /> Add an expense</button>} />
      </div>
    );
  }

  return (
    <div className="screen">
      <PageHeading
        kicker={`${trip.name} · settlement plan`}
        title="Settle fairly"
        description="A deterministic payment plan that balances the group with as few transfers as practical."
        action={<button className="button button-secondary" type="button" onClick={onSimplify}><RotateCcw size={17} /> Simplify</button>}
      />

      <section className={allSettled ? "settlement-summary complete" : "settlement-summary"}>
        <div className="settlement-summary-icon">{allSettled ? <CheckCircle2 size={30} /> : <HandCoins size={30} />}</div>
        <div><span className="section-kicker">{allSettled ? "Trip balanced" : "Still to settle"}</span><h2>{allSettled ? "Everyone is all settled" : formatMoney(outstanding, trip.currency)}</h2><p>{allSettled ? "Great trips make great stories, not money worries." : `${pending.length} payment${pending.length === 1 ? "" : "s"} will clear all balances.`}</p></div>
        <div className="settlement-progress"><span><strong>{completed.length}</strong> of {transfers.length} paid</span><span className="progress-track"><span style={{ width: `${transfers.length ? (completed.length / transfers.length) * 100 : 100}%` }} /></span></div>
      </section>

      <div className="settlement-grid">
        <section className="card transfer-card">
          <div className="section-heading"><div><span className="section-kicker">Suggested payments</span><h2>Who pays whom</h2></div><span className="count-badge">{pending.length} pending</span></div>
          <div className="transfer-list">
            {transfers.length === 0 ? (
              <div className="inline-success"><CheckCircle2 size={22} /><span><strong>No transfers needed</strong><small>Everyone paid exactly their share.</small></span></div>
            ) : transfers.map((transfer) => {
              const from = memberById.get(transfer.fromMemberId)!;
              const to = memberById.get(transfer.toMemberId)!;
              const paid = trip.settledTransferIds.includes(transfer.id);
              return (
                <article className={paid ? "transfer-row paid" : "transfer-row"} key={transfer.id}>
                  <div className="transfer-people"><Avatar member={from} /><span><strong>{from.name}</strong><small>pays</small></span><span className="transfer-arrow"><ChevronRight size={18} /></span><Avatar member={to} /><span><strong>{to.name}</strong><small>receives</small></span></div>
                  <strong className="transfer-amount">{formatMoney(transfer.amountMinor, trip.currency)}</strong>
                  <button className={paid ? "button transfer-button paid" : "button transfer-button"} type="button" onClick={() => onToggleTransfer(transfer.id)}><Check size={16} /> {paid ? "Paid" : "Mark paid"}</button>
                </article>
              );
            })}
          </div>
        </section>

        <section className="card balance-card">
          <div className="section-heading"><div><span className="section-kicker">Net positions</span><h2>Member balances</h2></div></div>
          <div className="balance-list">
            {balances.map((balance) => {
              const member = memberById.get(balance.memberId)!;
              const status = balance.netMinor > 0 ? "receives" : balance.netMinor < 0 ? "owes" : "settled";
              return (
                <div className="balance-row" key={member.id}><Avatar member={member} /><span><strong>{member.name}</strong><small>Paid {formatMoney(balance.paidMinor, trip.currency)} · Share {formatMoney(balance.owedMinor, trip.currency)}</small></span><span className={`balance-value ${status}`}><small>{status === "receives" ? "gets back" : status === "owes" ? "pays" : "settled"}</small><strong>{formatMoney(Math.abs(balance.netMinor), trip.currency)}</strong></span></div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

function ReportsScreen({ trip, onExport }: { trip: Trip; onExport: () => void }) {
  const balances = calculateBalances(trip);
  const total = totalSpent(trip);
  const largest = [...trip.expenses].sort((a, b) => b.amountMinor - a.amountMinor).slice(0, 4);
  const maxPaid = Math.max(...balances.map((balance) => balance.paidMinor), 1);

  return (
    <div className="screen">
      <PageHeading
        kicker={`${trip.name} · spending insights`}
        title="Trip reports"
        description="Understand where the money went and who covered it."
        action={<button className="button button-secondary" type="button" onClick={onExport} disabled={trip.expenses.length === 0}><Download size={17} /> Export CSV</button>}
      />
      <section className="report-stat-grid">
        <StatCard label="Total spend" value={formatMoney(total, trip.currency)} icon={CircleDollarSign} tone="blue" />
        <StatCard label="Average expense" value={formatMoney(trip.expenses.length ? Math.round(total / trip.expenses.length) : 0, trip.currency)} icon={Receipt} tone="green" />
        <StatCard label="Largest expense" value={formatMoney(largest[0]?.amountMinor ?? 0, trip.currency)} icon={BarChart3} tone="amber" />
      </section>
      {trip.expenses.length === 0 ? (
        <EmptyState icon={BarChart3} title="Reports need expense data" description="Charts and spending breakdowns will appear after you record a trip expense." />
      ) : (
        <div className="reports-grid">
          <section className="card report-category-card"><div className="section-heading"><div><span className="section-kicker">Breakdown</span><h2>By category</h2></div></div><CategoryDonut trip={trip} /></section>
          <section className="card trend-card"><div className="section-heading"><div><span className="section-kicker">Trip timeline</span><h2>Spend over time</h2></div></div><TrendChart trip={trip} /></section>
          <section className="card member-spend-card"><div className="section-heading"><div><span className="section-kicker">Contributions</span><h2>Paid by member</h2></div></div><div className="member-bars">{balances.map((balance) => { const member = trip.members.find((entry) => entry.id === balance.memberId)!; return <div className="member-bar-row" key={balance.memberId}><Avatar member={member} size="small" /><span className="member-bar-name">{member.name}</span><span className="bar-track"><span style={{ width: `${(balance.paidMinor / maxPaid) * 100}%`, backgroundColor: member.color }} /></span><strong>{formatMoney(balance.paidMinor, trip.currency)}</strong></div>; })}</div></section>
          <section className="card largest-card"><div className="section-heading"><div><span className="section-kicker">Top costs</span><h2>Largest expenses</h2></div></div><div className="ranked-list">{largest.map((expense, index) => <div key={expense.id}><span className="rank-number">{index + 1}</span><CategoryIcon category={expense.category} /><span><strong>{expense.title}</strong><small>{formatShortDate(expense.expenseDate)}</small></span><strong>{formatMoney(expense.amountMinor, trip.currency)}</strong></div>)}</div></section>
        </div>
      )}
    </div>
  );
}

function SettingsScreen({
  trip,
  installed,
  installAvailable,
  onInstall,
  onEditTrip,
  onToggleArchive,
  onExportBackup,
  onReset,
}: {
  trip: Trip;
  installed: boolean;
  installAvailable: boolean;
  onInstall: () => void;
  onEditTrip: () => void;
  onToggleArchive: () => void;
  onExportBackup: () => void;
  onReset: () => void;
}) {
  return (
    <div className="screen settings-screen">
      <PageHeading kicker="Preferences and data" title="Settings" description="Manage this trip, your installed app, and local data." />
      <div className="settings-grid">
        <section className="card setting-card install-setting-card">
          <div className="setting-icon green"><Smartphone size={23} /></div>
          <div><span className="section-kicker">Android-ready PWA</span><h2>{installed ? "TripSplit is installed" : "Install TripSplit"}</h2><p>{installed ? "Launch it from your home screen in a focused app window." : installAvailable ? "Your browser is ready to add TripSplit to your home screen." : "In Android Chrome, open the menu and choose Install app or Add to Home screen."}</p></div>
          <button className="button button-primary" type="button" onClick={onInstall} disabled={installed}>{installed ? <CheckCircle2 size={17} /> : <Download size={17} />}{installed ? "Installed" : "Install app"}</button>
        </section>

        <section className="card setting-card">
          <div className="setting-icon blue"><Plane size={23} /></div>
          <div><span className="section-kicker">Active trip</span><h2>{trip.name}</h2><p>{trip.destination} · {trip.currency} · {trip.status === "active" ? "Open for changes" : "Archived and read-only"}</p></div>
          <div className="setting-actions"><button className="button button-secondary" type="button" onClick={onEditTrip}><Pencil size={16} /> Edit details</button><button className="button button-secondary" type="button" onClick={onToggleArchive}><Archive size={16} /> {trip.status === "active" ? "Archive" : "Reopen"}</button></div>
        </section>

        <section className="card setting-card">
          <div className="setting-icon violet"><Cloud size={23} /></div>
          <div><span className="section-kicker">Local-first data</span><h2>Backup your trips</h2><p>This showcase stores trip data on this device. Download a JSON backup before clearing browser storage.</p></div>
          <button className="button button-secondary" type="button" onClick={onExportBackup}><Download size={17} /> Download backup</button>
        </section>

        <section className="card setting-card safety-card">
          <div className="setting-icon amber"><ShieldCheck size={23} /></div>
          <div><span className="section-kicker">Showcase mode</span><h2>Privacy and sync</h2><p>No financial data is sent to a server in this deployment. Authentication, cloud sync, and private receipt storage require a production backend before use with sensitive data.</p></div>
        </section>
      </div>

      <section className="card data-controls">
        <div><span className="section-kicker">Demo data</span><h2>Restore the showcase</h2><p>Remove local changes and bring back all sample trips, expenses, and balances.</p></div>
        <button className="button button-danger" type="button" onClick={onReset}><RotateCcw size={17} /> Reset sample data</button>
      </section>
    </div>
  );
}

function CategoryDonut({ trip }: { trip: Trip }) {
  const totals = totalsByCategory(trip);
  const total = totalSpent(trip);
  const categories = (Object.keys(CATEGORY_META) as ExpenseCategory[]).filter(
    (category) => totals[category] > 0,
  );
  let cursor = 0;
  const gradient = categories.map((category) => {
    const start = cursor;
    cursor += total ? (totals[category] / total) * 100 : 0;
    return `${CATEGORY_META[category].color} ${start}% ${cursor}%`;
  }).join(", ");

  return (
    <div className="donut-layout">
      <div
        className="donut-chart"
        style={{ background: total ? `conic-gradient(${gradient})` : "#e7edf4" }}
        role="img"
        aria-label={`Total spending ${formatMoney(total, trip.currency)} by category`}
      >
        <span><strong>{formatMoney(total, trip.currency)}</strong><small>Total</small></span>
      </div>
      <div className="category-legend">
        {categories.length ? categories.map((category) => (
          <div key={category}><span className="legend-dot" style={{ backgroundColor: CATEGORY_META[category].color }} /><span>{CATEGORY_META[category].label}</span><strong>{Math.round((totals[category] / total) * 100)}%</strong></div>
        )) : <p>No spending yet.</p>}
      </div>
    </div>
  );
}

function TrendChart({ trip }: { trip: Trip }) {
  const daily = trip.expenses.reduce<Map<string, number>>((result, expense) => {
    result.set(expense.expenseDate, (result.get(expense.expenseDate) ?? 0) + expense.amountMinor);
    return result;
  }, new Map());
  const entries = Array.from(daily.entries()).sort(([a], [b]) => a.localeCompare(b));
  const max = Math.max(...entries.map(([, amount]) => amount), 1);
  const points = entries.map(([date, amount], index) => ({
    date,
    amount,
    x: entries.length === 1 ? 300 : 38 + (index / (entries.length - 1)) * 524,
    y: 174 - (amount / max) * 126,
  }));

  return (
    <div className="trend-chart-wrap">
      <svg className="trend-chart" viewBox="0 0 600 220" role="img" aria-label="Daily trip spending trend">
        <defs><linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f8fe6" stopOpacity=".26" /><stop offset="1" stopColor="#2f8fe6" stopOpacity="0" /></linearGradient></defs>
        {[48, 90, 132, 174].map((y) => <line key={y} x1="30" x2="570" y1={y} y2={y} stroke="#dfe8f2" strokeDasharray="4 6" />)}
        {points.length > 1 ? <path d={`M ${points.map((point) => `${point.x} ${point.y}`).join(" L ")} L ${points.at(-1)!.x} 178 L ${points[0].x} 178 Z`} fill="url(#trend-fill)" /> : null}
        <polyline points={points.map((point) => `${point.x},${point.y}`).join(" ")} fill="none" stroke="#1672d4" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point) => <g key={point.date}><circle cx={point.x} cy={point.y} r="6" fill="#fff" stroke="#1672d4" strokeWidth="4"><title>{formatShortDate(point.date)}: {formatMoney(point.amount, trip.currency)}</title></circle><text x={point.x} y="204" textAnchor="middle" fill="#66778f" fontSize="12">{new Intl.DateTimeFormat("en", { day: "numeric", month: "short" }).format(new Date(`${point.date}T00:00:00`))}</text></g>)}
      </svg>
      <div className="trend-summary"><span>Peak day</span><strong>{formatMoney(max, trip.currency)}</strong></div>
    </div>
  );
}

function PageHeading({
  kicker,
  title,
  description,
  action,
}: {
  kicker: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="page-heading"><div><span className="section-kicker">{kicker}</span><h1>{title}</h1><p>{description}</p></div>{action ? <div className="page-heading-action">{action}</div> : null}</header>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="empty-state card"><span className="empty-icon"><Icon size={30} /></span><h2>{title}</h2><p>{description}</p>{action}</section>
  );
}

function downloadFile(fileName: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}
