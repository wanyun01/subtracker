import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toSubscriptionDTO } from "@/lib/serialize";
import { validateSubscription } from "@/lib/validate";

type Ctx = { params: Promise<{ id: string }> };

async function getId(ctx: Ctx) {
  const id = Number((await ctx.params).id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PUT(req: Request, ctx: Ctx) {
  const id = await getId(ctx);
  if (!id) return NextResponse.json({ error: "無效的 id" }, { status: 400 });

  let data;
  try {
    data = validateSubscription(await req.json(), true);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }

  const exists = await prisma.subscription.findUnique({ where: { id } });
  if (!exists) return NextResponse.json({ error: "找不到此訂閱" }, { status: 404 });

  const sub = await prisma.subscription.update({ where: { id }, data });
  return NextResponse.json(toSubscriptionDTO(sub));
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const id = await getId(ctx);
  if (!id) return NextResponse.json({ error: "無效的 id" }, { status: 400 });

  const { count } = await prisma.subscription.deleteMany({ where: { id } });
  if (count === 0) return NextResponse.json({ error: "找不到此訂閱" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
