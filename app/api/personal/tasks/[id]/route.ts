import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const userId = (session as any).userId;
  const task = await prisma.personalTask.findFirst({ where: { id: params.id, userId } });
  if (!task) return NextResponse.json({ error: "Tâche introuvable" }, { status: 404 });

  const body = await req.json();
  const updated = await prisma.personalTask.update({
    where: { id: task.id },
    data: {
      ...(typeof body.done === "boolean" && { done: body.done }),
      ...(typeof body.title === "string" && body.title.trim() && { title: body.title.trim() }),
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const userId = (session as any).userId;
  const task = await prisma.personalTask.findFirst({ where: { id: params.id, userId } });
  if (!task) return NextResponse.json({ error: "Tâche introuvable" }, { status: 404 });

  await prisma.personalTask.delete({ where: { id: task.id } });
  return NextResponse.json({ success: true });
}
