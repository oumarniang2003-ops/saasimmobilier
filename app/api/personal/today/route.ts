import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTodayEvents, getUnreadEmails, isGoogleConnected, type TodayEvent, type UnreadEmail } from "@/lib/google";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const userId = (session as any).userId;
  const connected = await isGoogleConnected(userId);

  let events: TodayEvent[] = [];
  let unread: { count: number; samples: UnreadEmail[] } = { count: 0, samples: [] };
  let googleError = false;

  if (connected) {
    try {
      [events, unread] = await Promise.all([getTodayEvents(userId), getUnreadEmails(userId, 8)]);
    } catch {
      googleError = true;
    }
  }

  const tasks = await prisma.personalTask.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });

  return NextResponse.json({ connected, googleError, events, unread, tasks });
}
