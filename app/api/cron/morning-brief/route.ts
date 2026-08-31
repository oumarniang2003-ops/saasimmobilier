import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateAndSaveMorningBrief } from "@/lib/brief";

// Déclenché chaque matin à 8h par le cron Vercel défini dans vercel.json.
// Génère et sauvegarde le brief du jour de chaque agent (avec ou sans
// Google connecté — le brief reste utile pour la liste de tâches seule).
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const users = await prisma.user.findMany({ select: { id: true } });
  const results = await Promise.allSettled(users.map((u) => generateAndSaveMorningBrief(u.id)));
  const generated = results.filter((r) => r.status === "fulfilled").length;

  return NextResponse.json({ generated, total: users.length });
}
