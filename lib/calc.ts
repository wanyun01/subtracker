import type { Cycle, SubscriptionDTO } from "./constants";

/** 將任一週期金額換算成「每月等值金額」 */
export function monthlyAmount(amount: number, cycle: Cycle): number {
  switch (cycle) {
    case "WEEKLY":
      return amount * 4.33;
    case "MONTHLY":
      return amount;
    case "QUARTERLY":
      return amount / 3;
    case "YEARLY":
      return amount / 12;
  }
}

export function computeStats(subs: SubscriptionDTO[]) {
  const active = subs.filter((s) => s.status === "ACTIVE");
  const cancelled = subs.filter((s) => s.status === "CANCELLED");

  const monthly = active.reduce((sum, s) => sum + monthlyAmount(s.amount, s.cycle), 0);
  const saved = cancelled.reduce((sum, s) => sum + monthlyAmount(s.amount, s.cycle), 0);

  const byCategory = new Map<string, number>();
  for (const s of active) {
    byCategory.set(s.category, (byCategory.get(s.category) ?? 0) + monthlyAmount(s.amount, s.cycle));
  }

  return {
    monthly,
    yearly: monthly * 12,
    saved,
    pie: [...byCategory.entries()].map(([name, value]) => ({ name, value: Math.round(value) })),
  };
}

export function formatTWD(n: number): string {
  return `NT$ ${Math.round(n).toLocaleString("zh-TW")}`;
}
