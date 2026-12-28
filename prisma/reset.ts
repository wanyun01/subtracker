/**
 * npm run db:reset：清空所有訂閱與通知，再重新寫入 Demo 資料。
 *
 * 防誤刪保護：
 * 1. 在 Vercel 或 NODE_ENV=production 環境一律拒絕執行。
 * 2. 會先顯示即將清空的主機與資料庫名稱，必須手動輸入「資料庫名稱」才會繼續。
 *    非互動環境（例如 CI）必須設定 CONFIRM_DB_RESET=<資料庫名稱>。
 * 3. 只刪除資料列，不會刪除資料表或改動 schema。
 */
import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { PrismaClient } from "@prisma/client";
import { seedIfEmpty } from "./seed";

if (existsSync(".env")) process.loadEnvFile(".env");

async function confirm(): Promise<boolean> {
  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    console.error("[reset] 拒絕執行：偵測到正式環境（VERCEL 或 NODE_ENV=production）");
    return false;
  }

  const raw = process.env.DATABASE_URL;
  if (!raw) {
    console.error("[reset] 找不到 DATABASE_URL");
    return false;
  }
  const url = new URL(raw);
  const dbName = url.pathname.replace(/^\//, "");

  console.log("⚠️  即將清空以下資料庫中的所有訂閱與通知：");
  console.log(`    主機：${url.hostname}`);
  console.log(`    資料庫：${dbName}`);

  if (process.env.CONFIRM_DB_RESET !== undefined) {
    return process.env.CONFIRM_DB_RESET === dbName;
  }
  if (!process.stdin.isTTY) {
    console.error(`[reset] 非互動環境，請設定 CONFIRM_DB_RESET=${dbName} 才能執行`);
    return false;
  }

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(`請輸入資料庫名稱「${dbName}」以確認（其他輸入即取消）：`);
  rl.close();
  return answer.trim() === dbName;
}

async function main() {
  if (!(await confirm())) {
    console.log("[reset] 已取消，未變更任何資料");
    process.exitCode = 1;
    return;
  }

  const prisma = new PrismaClient();
  try {
    const [n, s] = await prisma.$transaction([prisma.notification.deleteMany(), prisma.subscription.deleteMany()]);
    console.log(`[reset] 已刪除 ${s.count} 筆訂閱、${n.count} 則通知`);
    await seedIfEmpty(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
