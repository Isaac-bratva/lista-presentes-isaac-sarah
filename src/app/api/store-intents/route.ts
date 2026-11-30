import { db } from "@/db";
import { contributions, gifts } from "@/db/schema";
import { clampText } from "@/lib/utils";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

type Body = {
  giftId?: number;
  guestName?: string;
  message?: string;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ error: "Requisição inválida" }, { status: 400 });
  }

  const giftId = Number(body.giftId);
  if (!Number.isInteger(giftId) || giftId <= 0) {
    return Response.json({ error: "Presente inválido" }, { status: 400 });
  }

  const [gift] = await db.select().from(gifts).where(eq(gifts.id, giftId)).limit(1);
  if (!gift || !gift.isActive || !gift.externalUrl) {
    return Response.json({ error: "Presente não encontrado" }, { status: 404 });
  }

  await db.insert(contributions).values({
    giftId: gift.id,
    giftSlug: gift.slug,
    giftTitle: gift.title,
    amountCents: gift.amountCents,
    guestName: clampText(body.guestName ?? "", 80),
    message: clampText(body.message ?? "", 480),
    paymentMethod: "store",
    isPublic: false,
    status: "pending",
  });

  return Response.json({ ok: true });
}
