import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Met à jour le locataire ET son bail principal en une seule étape, pour
// rester cohérent avec le formulaire de création (1 seul écran).
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const agencyId = (session as any).agencyId;
  const tenant = await prisma.tenant.findFirst({
    where: { id: params.id, agencyId },
    include: { leases: { orderBy: { createdAt: "asc" } } },
  });
  if (!tenant) return NextResponse.json({ error: "Locataire introuvable" }, { status: 404 });

  const body = await req.json();
  const { name, phone, email, propertyLabel, monthlyRent, dueDay, landlordId } = body;
  if (!name || !propertyLabel || !monthlyRent) {
    return NextResponse.json({ error: "Nom, bien et loyer mensuel requis" }, { status: 400 });
  }

  let validLandlordId: string | null = null;
  if (landlordId) {
    const landlord = await prisma.landlord.findFirst({ where: { id: landlordId, agencyId } });
    validLandlordId = landlord?.id ?? null;
  }

  const primaryLease = tenant.leases[0];

  const updated = await prisma.tenant.update({
    where: { id: tenant.id },
    data: {
      name,
      phone: phone || null,
      email: email || null,
      ...(primaryLease && {
        leases: {
          update: {
            where: { id: primaryLease.id },
            data: {
              propertyLabel,
              monthlyRent,
              dueDay: dueDay || 5,
              landlordId: validLandlordId,
            },
          },
        },
      }),
    },
    include: { leases: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const agencyId = (session as any).agencyId;
  const tenant = await prisma.tenant.findFirst({ where: { id: params.id, agencyId } });
  if (!tenant) return NextResponse.json({ error: "Locataire introuvable" }, { status: 404 });

  // Les baux et paiements de loyer liés sont supprimés en cascade (schema.prisma).
  await prisma.tenant.delete({ where: { id: tenant.id } });

  return NextResponse.json({ success: true });
}
