import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNotificationDTO } from "@/lib/serialize";

export const dynamic = "force-dynamic";

export async function GET() {
  const list = await prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  return NextResponse.json(list.map(toNotificationDTO));
}

/** 全部標示已讀 */
export async function PATCH() {
  await prisma.notification.updateMany({ where: { read: false }, data: { read: true } });
  return NextResponse.json({ ok: true });
}
