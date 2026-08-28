import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const agencyId = (session as any).agencyId;
  const currentUserId = (session as any).userId;

  const target = await prisma.user.findFirst({ where: { id: params.id, agencyId } });
  if (!target) return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });

  if (target.id === currentUserId) {
    return NextResponse.json({ error: "Vous ne pouvez pas vous retirer vous-même" }, { status: 400 });
  }

  const remaining = await prisma.user.count({ where: { agencyId } });
  if (remaining <= 1) {
    return NextResponse.json({ error: "Impossible de retirer le dernier utilisateur de l'agence" }, { status: 400 });
  }

  await prisma.user.delete({ where: { id: target.id } });

  return NextResponse.json({ success: true });
}
