import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toSubscriptionDTO } from "@/lib/serialize";
import { validateSubscription, type SubscriptionInput } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  const subs = await prisma.subscription.findMany({ orderBy: { nextBillingDate: "asc" } });
  return NextResponse.json(subs.map(toSubscriptionDTO));
}

export async function POST(req: Request) {
  try {
    const data = validateSubscription(await req.json()) as SubscriptionInput;
    const sub = await prisma.subscription.create({ data });
    return NextResponse.json(toSubscriptionDTO(sub), { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
