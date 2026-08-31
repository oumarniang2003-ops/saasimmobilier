import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const userId = (session as any).userId;
  const tasks = await prisma.personalTask.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
  return NextResponse.json(tasks);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const userId = (session as any).userId;
  const { title } = await req.json();
  if (!title || !String(title).trim()) {
    return NextResponse.json({ error: "Titre requis" }, { status: 400 });
  }

  const task = await prisma.personalTask.create({ data: { userId, title: String(title).trim() } });
  return NextResponse.json(task, { status: 201 });
}
