import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateAndSaveMorningBrief, getTodaysBrief } from "@/lib/brief";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const userId = (session as any).userId;
  const brief = (await getTodaysBrief(userId)) ?? (await generateAndSaveMorningBrief(userId));
  return NextResponse.json(brief);
}

// Régénère le brief à la demande (bouton "Régénérer" côté client), sans
// attendre le cron de 8h.
export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const userId = (session as any).userId;
  const brief = await generateAndSaveMorningBrief(userId);
  return NextResponse.json(brief);
}
