// Subscriptions (#477): recurring digital service and trial monitor.
// Per-currency monthly average spend, nearest renewal sorting, cycle advancement, and Today reminder window.
import { type Day, addDays, diffDays } from "./dates";
import { dayMonth, dayMonthYear } from "./format";

export const SUBSCRIPTION_CYCLES = ["monthly", "yearly", "weekly"] as const;
export type SubscriptionCycle = (typeof SUBSCRIPTION_CYCLES)[number];

export const SUBSCRIPTION_STATUSES = ["active", "trial", "paused"] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const COMMON_CURRENCIES = ["EUR", "USD", "GBP", "RUB"] as const;

export const DEFAULT_REMIND_DAYS = 3;
export const MAX_REMIND_DAYS = 30;

export const CYCLE_LABELS: Record<SubscriptionCycle, string> = {
  monthly: "Monthly",
  yearly: "Yearly",
  weekly: "Weekly",
};

export const CYCLE_SHORT: Record<SubscriptionCycle, string> = {
  monthly: "/ mo",
  yearly: "/ yr",
  weekly: "/ wk",
};

export const STATUS_LABELS: Record<SubscriptionStatus, string> = {
  active: "Active",
  trial: "Trial",
  paused: "Paused",
};

export type SubscriptionLike = {
  id: string;
  name: string;
  amount: number;
  currency: string;
  cycle: SubscriptionCycle;
  nextRenewal: Day;
  status: SubscriptionStatus;
  remindDays: number;
  paymentMethod: string;
  url: string;
  note: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

const CURRENCY_ORDER = new Map<string, number>(COMMON_CURRENCIES.map((c, i) => [c, i]));

const PREFIX_SYMBOLS: Record<string, string> = {
  EUR: "€",
  USD: "$",
  GBP: "£",
};

const SUFFIX_SYMBOLS: Record<string, string> = {
  RUB: "₽",
};

/** Clean currency code (uppercase, 1–8 chars, fallback EUR). */
export function normalizeCurrency(raw: string | null | undefined): string {
  const clean = String(raw ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9$€£₽]/g, "")
    .slice(0, 8);
  if (clean === "€") return "EUR";
  if (clean === "$") return "USD";
  if (clean === "£") return "GBP";
  if (clean === "₽") return "RUB";
  return clean || "EUR";
}

/** Format a numeric amount in a given currency without decimals for whole numbers. */
export function formatMoney(amount: number, currency: string): string {
  const code = normalizeCurrency(currency);
  const rounded = Math.round(amount * 100) / 100;
  const whole = Math.abs(rounded - Math.round(rounded)) < 0.005;
  const num = whole
    ? Math.round(rounded).toLocaleString("en-US").replace(/,/g, "\u202F")
    : rounded.toFixed(2);
  if (PREFIX_SYMBOLS[code]) return `${PREFIX_SYMBOLS[code]}${num}`;
  if (SUFFIX_SYMBOLS[code]) return `${num}\u202F${SUFFIX_SYMBOLS[code]}`;
  return `${code} ${num}`;
}

/** Normalize a subscription's price to a monthly equivalent. */
export function monthlyEquivalent(amount: number, cycle: SubscriptionCycle): number {
  if (cycle === "yearly") return amount / 12;
  if (cycle === "weekly") return (amount * 52) / 12;
  return amount;
}

/** Monthly average spend across active subscriptions, grouped separately per currency. */
export function monthlyTotalsByCurrency(
  rows: readonly SubscriptionLike[],
): { currency: string; monthly: number }[] {
  const totals = new Map<string, number>();
  for (const r of rows) {
    if (r.deletedAt || r.status !== "active") continue;
    const code = normalizeCurrency(r.currency);
    totals.set(code, (totals.get(code) ?? 0) + monthlyEquivalent(r.amount, r.cycle));
  }
  return [...totals.entries()]
    .sort(([a], [b]) => {
      const ia = CURRENCY_ORDER.get(a) ?? 999;
      const ib = CURRENCY_ORDER.get(b) ?? 999;
      return ia - ib || a.localeCompare(b);
    })
    .map(([currency, monthly]) => ({ currency, monthly }));
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Advance a YYYY-MM-DD renewal date by one billing cycle, clamping end-of-month dates cleanly. */
export function advanceRenewalDate(day: Day, cycle: SubscriptionCycle): Day {
  if (cycle === "weekly") return addDays(day, 7);
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  const nextYear = cycle === "yearly" ? y + 1 : m === 12 ? y + 1 : y;
  const nextMonth = cycle === "yearly" ? m : m === 12 ? 1 : m + 1;
  const clamped = Math.min(d, daysInMonth(nextYear, nextMonth));
  return `${String(nextYear).padStart(4, "0")}-${String(nextMonth).padStart(2, "0")}-${String(clamped).padStart(2, "0")}`;
}

/** Split live subscriptions into upcoming (Active + Trial, nearest renewal first) and Paused. */
export function splitSubscriptions<T extends SubscriptionLike>(
  rows: readonly T[],
): { upcoming: T[]; paused: T[]; activeCount: number; trialCount: number } {
  const live = rows.filter((r) => !r.deletedAt);
  const upcoming = live
    .filter((r) => r.status !== "paused")
    .sort(
      (a, b) =>
        a.nextRenewal.localeCompare(b.nextRenewal) ||
        Number(b.status === "trial") - Number(a.status === "trial") ||
        a.name.localeCompare(b.name),
    );
  const paused = live
    .filter((r) => r.status === "paused")
    .sort((a, b) => a.name.localeCompare(b.name));
  return {
    upcoming,
    paused,
    activeCount: upcoming.filter((r) => r.status === "active").length,
    trialCount: upcoming.filter((r) => r.status === "trial").length,
  };
}

/** Subscriptions whose renewal or trial end should surface gently on Today for `viewedDay`. */
export function dueSubscriptionReminders<T extends SubscriptionLike>(
  rows: readonly T[],
  viewedDay: Day,
  currentDay: Day,
): T[] {
  return rows
    .filter((r) => {
      if (r.deletedAt || r.status === "paused" || r.remindDays <= 0) return false;
      const delta = diffDays(viewedDay, r.nextRenewal);
      if (delta >= 0 && delta <= r.remindDays) return true;
      return viewedDay === currentDay && delta < 0;
    })
    .sort(
      (a, b) =>
        a.nextRenewal.localeCompare(b.nextRenewal) ||
        Number(b.status === "trial") - Number(a.status === "trial") ||
        a.name.localeCompare(b.name),
    );
}

/** Calm relative countdown label for a subscription's next renewal date. */
export function renewalCountdownLabel(
  nextRenewal: Day,
  refDay: Day,
  status: SubscriptionStatus,
): string {
  const delta = diffDays(refDay, nextRenewal);
  const trial = status === "trial";
  if (delta < 0) return trial ? "Trial ended" : "Overdue";
  if (delta === 0) return trial ? "Ends today" : "Renews today";
  if (delta === 1) return trial ? "Ends tomorrow" : "Renews tomorrow";
  if (delta <= 14) return trial ? `Ends in ${delta} days` : `In ${delta} days`;
  return nextRenewal.slice(0, 4) === refDay.slice(0, 4)
    ? dayMonth(nextRenewal)
    : dayMonthYear(nextRenewal);
}
