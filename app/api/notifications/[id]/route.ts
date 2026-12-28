import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** 單則標示已讀 */
export async function PATCH(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: "無效的 id" }, { status: 400 });

  const { count } = await prisma.notification.updateMany({ where: { id }, data: { read: true } });
  if (count === 0) return NextResponse.json({ error: "找不到此通知" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
