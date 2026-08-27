import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!(session as any)?.isSuperAdmin) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const agencies = await prisma.agency.findMany({
    include: {
      subscription: true,
      users: { select: { name: true, email: true }, orderBy: { createdAt: "asc" }, take: 1 },
      _count: { select: { tenants: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(agencies);
}
