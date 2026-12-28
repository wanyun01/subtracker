/**
 * 建立 5 筆 Demo 訂閱。只在資料庫「沒有任何訂閱」時執行，永遠不會刪除資料。
 * 要清空重來請用 npm run db:reset（有防誤刪確認）。
 */
import { PrismaClient } from "@prisma/client";
import { addDays, today } from "../lib/dates";
import { runDailyCheck } from "../lib/scheduler";

export async function seedIfEmpty(prisma: PrismaClient) {
  const count = await prisma.subscription.count();
  if (count > 0) {
    console.log(`[seed] 已有 ${count} 筆訂閱，略過假資料`);
    return;
  }

  const t = today();
  // 日期以「今天」為基準，任何時候打開都有即將扣款的項目可 Demo
  await prisma.subscription.createMany({
    data: [
      { name: "Netflix", category: "影音", amount: 390, cycle: "MONTHLY", nextBillingDate: addDays(t, 2), remindDays: 3, status: "ACTIVE" },
      { name: "健身房（季繳）", category: "健身", amount: 3600, cycle: "QUARTERLY", nextBillingDate: addDays(t, 5), remindDays: 7, status: "ACTIVE" },
      { name: "Spotify", category: "音樂", amount: 149, cycle: "MONTHLY", nextBillingDate: addDays(t, 12), remindDays: 3, status: "ACTIVE" },
      { name: "Notion Plus（年繳）", category: "工具", amount: 3000, cycle: "YEARLY", nextBillingDate: addDays(t, 45), remindDays: 7, status: "ACTIVE" },
      { name: "Disney+", category: "影音", amount: 270, cycle: "MONTHLY", nextBillingDate: addDays(t, 9), remindDays: 3, status: "CANCELLED" },
    ],
  });

  // 先跑一次排程，讓首頁一打開就有通知
  const result = await runDailyCheck(prisma, t);
  console.log(`[seed] 已建立 5 筆訂閱，產生 ${result.remindersCreated} 則提醒通知`);
}

// 直接執行此檔（npm run db:setup）時才跑；被 reset.ts import 時不會自動執行
if (process.argv[1]?.replace(/\\/g, "/").endsWith("prisma/seed.ts")) {
  const prisma = new PrismaClient();
  seedIfEmpty(prisma)
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
