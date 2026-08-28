import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateRentPaymentsForMonth, markOverdueRentPayments, currentMonthKey } from "@/lib/rent";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const agencyId = (session as any).agencyId;
  const month = currentMonthKey();

  // S'assure que le suivi du mois existe déjà pour tous les baux actifs,
  // pour pouvoir afficher le statut "payé / pas payé" directement ici.
  await generateRentPaymentsForMonth(agencyId, month);
  await markOverdueRentPayments(agencyId);

  const tenants = await prisma.tenant.findMany({
    where: { agencyId },
    include: {
      // Tous les baux (pas seulement les actifs) pour pouvoir afficher un
      // locataire dont le bail vient de se terminer, avec ses infos.
      leases: {
        include: { rentPayments: { where: { month } }, landlord: true },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const withStatus = tenants.map((t) => {
    // Le bail à afficher en priorité : l'actif, sinon le plus récent (terminé)
    const lease = t.leases.find((l) => l.active) ?? t.leases[0];
    const rentPayment = lease?.active ? lease.rentPayments[0] : undefined;
    return {
      id: t.id,
      name: t.name,
      phone: t.phone,
      email: t.email,
      leases: t.leases.map((l) => ({
        id: l.id,
        propertyLabel: l.propertyLabel,
        monthlyRent: l.monthlyRent,
        dueDay: l.dueDay,
        landlordId: l.landlordId,
        landlordName: l.landlord?.name ?? null,
        active: l.active,
      })),
      currentMonthStatus: rentPayment?.status ?? null, // null = pas de bail actif ou bail terminé
    };
  });

  return NextResponse.json(withStatus);
}

// Crée un locataire ET son bail en une seule étape (formulaire unique côté agent,
// plus rapide pour un usage quotidien qu'un flux en 2 écrans séparés)
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const agencyId = (session as any).agencyId;
  const body = await req.json();
  const { name, phone, email, propertyLabel, monthlyRent, dueDay, landlordId } = body;

  if (!name || !propertyLabel || !monthlyRent) {
    return NextResponse.json({ error: "Nom, bien et loyer mensuel requis" }, { status: 400 });
  }

  // Vérifie que le bailleur choisi (si précisé) appartient bien à cette agence
  let validLandlordId: string | undefined;
  if (landlordId) {
    const landlord = await prisma.landlord.findFirst({ where: { id: landlordId, agencyId } });
    validLandlordId = landlord?.id;
  }

  const tenant = await prisma.tenant.create({
    data: {
      agencyId,
      name,
      phone: phone || null,
      email: email || null,
      leases: {
        create: {
          agencyId,
          propertyLabel,
          monthlyRent,
          dueDay: dueDay || 5,
          landlordId: validLandlordId,
        },
      },
    },
    include: { leases: true },
  });

  return NextResponse.json(tenant, { status: 201 });
}
