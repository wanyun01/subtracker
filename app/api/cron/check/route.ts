import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { runDailyCheck } from "@/lib/scheduler";

/** 模擬每日排程：實務上可改由 cron / Vercel Cron 定時呼叫此端點 */
export async function POST() {
  const result = await runDailyCheck(prisma);
  return NextResponse.json(result);
}
