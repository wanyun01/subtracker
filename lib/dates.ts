// 所有日期都以「UTC 午夜」代表一個日曆日，避免時區造成的日期位移。
import type { Cycle } from "./constants";

const DAY_MS = 24 * 60 * 60 * 1000;

/** 'YYYY-MM-DD' -> Date (UTC 午夜) */
export function parseDate(s: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error(`無效日期格式：${s}`);
  const d = new Date(`${s}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`無效日期：${s}`);
  return d;
}

/** Date -> 'YYYY-MM-DD' */
export function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** 以本機時區的「今天」作為日曆日 */
export function today(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

export function addDays(d: Date, days: number): Date {
  return new Date(d.getTime() + days * DAY_MS);
}

export function diffDays(a: Date, b: Date): number {
  return Math.round((a.getTime() - b.getTime()) / DAY_MS);
}

function addMonths(d: Date, months: number): Date {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + months;
  const day = d.getUTCDate();
  // 月底日期自動夾到該月最後一天（例如 1/31 + 1 個月 = 2/28）
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(day, lastDay)));
}

export function nextPeriod(d: Date, cycle: Cycle): Date {
  switch (cycle) {
    case "WEEKLY":
      return addDays(d, 7);
    case "MONTHLY":
      return addMonths(d, 1);
    case "QUARTERLY":
      return addMonths(d, 3);
    case "YEARLY":
      return addMonths(d, 12);
  }
}
