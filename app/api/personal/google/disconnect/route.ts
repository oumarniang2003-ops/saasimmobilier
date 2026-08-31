import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const userId = (session as any).userId;
  await prisma.googleAccount.deleteMany({ where: { userId } });
  return NextResponse.json({ success: true });
}
