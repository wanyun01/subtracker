import type { PrismaClient } from "@prisma/client";
import { CYCLES, type Cycle } from "./constants";
import { diffDays, formatDate, nextPeriod, today as getToday } from "./dates";

export type CheckResult = {
  checked: number;
  remindersCreated: number;
  advanced: Array<{ name: string; from: string; to: string }>;
};

/**
 * 模擬每日排程檢查：
 * 1. 只處理「訂閱中」項目。
 * 2. 下次扣款日 <= 今天 → 視為已扣款，推進到下一期（可能連推多期），並發一則 BILLED 通知。
 * 3. 距離下次扣款日 <= 提前提醒天數 → 發一則 REMINDER 通知。
 * 通知以 (subscriptionId, billingDate, type) 做唯一鍵，同一期不會重複發送。
 */
export async function runDailyCheck(prisma: PrismaClient, now: Date = getToday()): Promise<CheckResult> {
  const subs = await prisma.subscription.findMany({ where: { status: "ACTIVE" } });
  const result: CheckResult = { checked: subs.length, remindersCreated: 0, advanced: [] };

  for (const sub of subs) {
    const cycle = sub.cycle as Cycle;
    let next = sub.nextBillingDate;

    if (diffDays(next, now) <= 0) {
      const billedOn = next;
      while (diffDays(next, now) <= 0) next = nextPeriod(next, cycle);

      await prisma.subscription.update({ where: { id: sub.id }, data: { nextBillingDate: next } });
      await createOnce(prisma, {
        subscriptionId: sub.id,
        type: "BILLED",
        billingDate: billedOn,
        message: `${sub.name} 已於 ${formatDate(billedOn)} 扣款 NT$ ${sub.amount}，下次扣款日推進至 ${formatDate(next)}（${CYCLES[cycle]}）`,
      });
      result.advanced.push({ name: sub.name, from: formatDate(billedOn), to: formatDate(next) });
    }

    const daysLeft = diffDays(next, now);
    if (daysLeft <= sub.remindDays) {
      const created = await createOnce(prisma, {
        subscriptionId: sub.id,
        type: "REMINDER",
        billingDate: next,
        message: `${sub.name} 將於 ${daysLeft} 天後（${formatDate(next)}）扣款 NT$ ${sub.amount}`,
      });
      if (created) result.remindersCreated++;
    }
  }

  return result;
}

async function createOnce(
  prisma: PrismaClient,
  data: { subscriptionId: number; type: string; billingDate: Date; message: string },
): Promise<boolean> {
  const exists = await prisma.notification.findUnique({
    where: {
      subscriptionId_billingDate_type: {
        subscriptionId: data.subscriptionId,
        billingDate: data.billingDate,
        type: data.type,
      },
    },
  });
  if (exists) return false;
  await prisma.notification.create({ data });
  return true;
}
