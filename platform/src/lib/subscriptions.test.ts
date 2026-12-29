import { describe, expect, test } from "bun:test";
import {
  type SubscriptionLike,
  advanceRenewalDate,
  dueSubscriptionReminders,
  formatMoney,
  monthlyEquivalent,
  monthlyTotalsByCurrency,
  normalizeCurrency,
  renewalCountdownLabel,
  splitSubscriptions,
} from "./subscriptions";

const sub = (overrides: Partial<SubscriptionLike> = {}): SubscriptionLike => ({
  id: "sub-1",
  name: "Cloud storage",
  amount: 9.99,
  currency: "EUR",
  cycle: "monthly",
  nextRenewal: "2026-12-31",
  status: "active",
  remindDays: 3,
  paymentMethod: "",
  url: "",
  note: "",
  createdAt: new Date("2026-12-01T10:00:00.000Z"),
  updatedAt: new Date("2026-12-01T10:00:00.000Z"),
  deletedAt: null,
  ...overrides,
});

describe("money and monthly normalization", () => {
  test("normalizes currency codes and symbols", () => {
    expect(normalizeCurrency("eur")).toBe("EUR");
    expect(normalizeCurrency("€")).toBe("EUR");
    expect(normalizeCurrency("$")).toBe("USD");
    expect(normalizeCurrency("₽")).toBe("RUB");
    expect(normalizeCurrency("  ")).toBe("EUR");
  });

  test("formats money cleanly for whole and fractional amounts", () => {
    expect(formatMoney(10, "EUR")).toBe("€10");
    expect(formatMoney(9.99, "EUR")).toBe("€9.99");
    expect(formatMoney(20, "USD")).toBe("$20");
    expect(formatMoney(1200, "RUB")).toBe("1\u202F200\u202F₽");
    expect(formatMoney(149.5, "SEK")).toBe("SEK 149.50");
  });

  test("computes per-currency monthly averages across active subscriptions only", () => {
    const rows = [
      sub({ id: "1", amount: 10, currency: "EUR", cycle: "monthly", status: "active" }),
      sub({ id: "2", amount: 120, currency: "EUR", cycle: "yearly", status: "active" }),
      sub({ id: "3", amount: 20, currency: "USD", cycle: "monthly", status: "active" }),
      sub({ id: "4", amount: 15, currency: "EUR", cycle: "monthly", status: "paused" }),
      sub({ id: "5", amount: 30, currency: "EUR", cycle: "monthly", status: "trial" }),
      sub({ id: "6", amount: 50, currency: "EUR", deletedAt: new Date() }),
    ];
    expect(monthlyEquivalent(120, "yearly")).toBe(10);
    expect(monthlyTotalsByCurrency(rows)).toEqual([
      { currency: "EUR", monthly: 20 },
      { currency: "USD", monthly: 20 },
    ]);
  });
});

describe("advanceRenewalDate", () => {
  test("advances monthly, yearly, and weekly with end-of-month clamping", () => {
    expect(advanceRenewalDate("2026-01-31", "monthly")).toBe("2026-02-28");
    expect(advanceRenewalDate("2028-01-31", "monthly")).toBe("2028-02-29");
    expect(advanceRenewalDate("2026-12-15", "monthly")).toBe("2027-01-15");
    expect(advanceRenewalDate("2028-02-29", "yearly")).toBe("2029-02-28");
    expect(advanceRenewalDate("2026-12-29", "weekly")).toBe("2027-01-05");
  });
});

describe("sorting and Today reminders", () => {
  test("sorts upcoming by nearest renewal with trials prioritized on ties, and separates paused", () => {
    const rows = [
      sub({ id: "a", name: "Music", nextRenewal: "2027-01-10", status: "active" }),
      sub({ id: "b", name: "Design tool", nextRenewal: "2026-12-31", status: "trial" }),
      sub({ id: "c", name: "Notes app", nextRenewal: "2026-12-31", status: "active" }),
      sub({ id: "d", name: "Streaming", nextRenewal: "2026-12-30", status: "paused" }),
    ];
    const split = splitSubscriptions(rows);
    expect(split.upcoming.map((s) => s.id)).toEqual(["b", "c", "a"]);
    expect(split.paused.map((s) => s.id)).toEqual(["d"]);
    expect(split.activeCount).toBe(2);
    expect(split.trialCount).toBe(1);
  });

  test("surfaces due reminders within remindDays and overdue items on today only", () => {
    const today = "2026-12-29";
    const rows = [
      sub({ id: "soon", nextRenewal: "2026-12-31", remindDays: 3 }),
      sub({ id: "far", nextRenewal: "2027-01-10", remindDays: 3 }),
      sub({ id: "custom", nextRenewal: "2027-01-04", remindDays: 7 }),
      sub({ id: "off", nextRenewal: "2026-12-30", remindDays: 0 }),
      sub({ id: "paused", nextRenewal: "2026-12-30", status: "paused", remindDays: 3 }),
      sub({ id: "overdue", nextRenewal: "2026-12-28", remindDays: 3 }),
    ];
    expect(dueSubscriptionReminders(rows, today, today).map((s) => s.id)).toEqual([
      "overdue",
      "soon",
      "custom",
    ]);
    // On another day, overdue is not duplicated; items within their window from that day appear
    expect(dueSubscriptionReminders(rows, "2027-01-08", today).map((s) => s.id)).toEqual(["far"]);
  });

  test("formats calm countdown labels", () => {
    expect(renewalCountdownLabel("2026-12-28", "2026-12-29", "active")).toBe("Overdue");
    expect(renewalCountdownLabel("2026-12-28", "2026-12-29", "trial")).toBe("Trial ended");
    expect(renewalCountdownLabel("2026-12-29", "2026-12-29", "active")).toBe("Renews today");
    expect(renewalCountdownLabel("2026-12-29", "2026-12-29", "trial")).toBe("Ends today");
    expect(renewalCountdownLabel("2026-12-30", "2026-12-29", "trial")).toBe("Ends tomorrow");
    expect(renewalCountdownLabel("2027-01-02", "2026-12-29", "active")).toBe("In 4 days");
    expect(renewalCountdownLabel("2027-01-02", "2026-12-29", "trial")).toBe("Ends in 4 days");
    expect(renewalCountdownLabel("2027-03-15", "2026-12-29", "active")).toBe("15 Mar 2027");
  });
});
