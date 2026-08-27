import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  plan: z.enum(["STARTER", "PRO", "AGENCY"]).optional(),
  status: z.enum(["TRIALING", "ACTIVE", "PAST_DUE", "CANCELED"]).optional(),
  currentPeriodEnd: z.string().nullable().optional(),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!(session as any)?.isSuperAdmin) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides" }, { status: 400 });
  }

  const { plan, status, currentPeriodEnd } = parsed.data;

  const subscription = await prisma.subscription.update({
    where: { agencyId: params.id },
    data: {
      ...(plan && { plan }),
      ...(status && { status }),
      ...(currentPeriodEnd !== undefined && {
        currentPeriodEnd: currentPeriodEnd ? new Date(currentPeriodEnd) : null,
      }),
    },
  });

  return NextResponse.json(subscription);
}
