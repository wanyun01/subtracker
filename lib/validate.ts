import { CATEGORIES, CYCLES, REMIND_OPTIONS, STATUSES } from "./constants";
import { parseDate } from "./dates";

export type SubscriptionInput = {
  name: string;
  category: string;
  amount: number;
  cycle: string;
  nextBillingDate: Date;
  remindDays: number;
  status: string;
};

/** 驗證前端送來的訂閱資料；partial=true 時允許只送部分欄位（例如只改狀態） */
export function validateSubscription(body: unknown, partial = false): Partial<SubscriptionInput> {
  if (typeof body !== "object" || body === null) throw new Error("請求格式錯誤");
  const b = body as Record<string, unknown>;
  const out: Partial<SubscriptionInput> = {};
  const need = (k: string) => !partial || k in b;

  if (need("name")) {
    const name = String(b.name ?? "").trim();
    if (!name || name.length > 100) throw new Error("服務名稱必填，且不超過 100 字");
    out.name = name;
  }
  if (need("category")) {
    if (!CATEGORIES.includes(b.category as never)) throw new Error("分類不正確");
    out.category = b.category as string;
  }
  if (need("amount")) {
    const amount = Number(b.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000) throw new Error("金額需為大於 0 的數字");
    out.amount = amount;
  }
  if (need("cycle")) {
    if (!(String(b.cycle) in CYCLES)) throw new Error("扣款週期不正確");
    out.cycle = b.cycle as string;
  }
  if (need("nextBillingDate")) {
    out.nextBillingDate = parseDate(String(b.nextBillingDate ?? ""));
  }
  if (need("remindDays")) {
    const r = Number(b.remindDays);
    if (!REMIND_OPTIONS.includes(r as never)) throw new Error("提醒天數需為 1、3 或 7");
    out.remindDays = r;
  }
  if (need("status")) {
    if (!(String(b.status) in STATUSES)) throw new Error("狀態不正確");
    out.status = b.status as string;
  }
  return out;
}
