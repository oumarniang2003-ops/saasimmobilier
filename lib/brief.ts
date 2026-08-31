import { prisma } from "./prisma";
import { getTodayEvents, getUnreadEmails, isGoogleConnected } from "./google";

const MAX_WORDS = 195; // marge de sécurité sous la limite de 200 mots demandée

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10); // "AAAA-MM-JJ"
}

function capWords(text: string, maxWords: number) {
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text.trim();
  return words.slice(0, maxWords).join(" ") + "…";
}

// Résumé déterministe (pas d'appel à un modèle externe) : composé à partir
// des événements du jour, des emails non lus et des tâches en attente.
export async function buildBriefText(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
  const firstName = (user?.name ?? "").split(" ")[0] || "";

  const connected = await isGoogleConnected(userId);
  const [events, unread, tasks] = await Promise.all([
    connected ? getTodayEvents(userId).catch(() => []) : Promise.resolve([]),
    connected ? getUnreadEmails(userId, 3).catch(() => ({ count: 0, samples: [] })) : Promise.resolve({ count: 0, samples: [] }),
    prisma.personalTask.findMany({ where: { userId, done: false }, orderBy: { createdAt: "asc" }, take: 5 }),
  ]);

  const dateLabel = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const parts: string[] = [`Bonjour${firstName ? " " + firstName : ""}, voici votre brief du ${dateLabel}.`];

  if (!connected) {
    parts.push("Connectez Google Agenda et Gmail pour inclure vos événements et emails dans ce brief.");
  } else {
    if (events.length === 0) {
      parts.push("Aucun événement au calendrier aujourd'hui.");
    } else {
      const preview = events
        .slice(0, 4)
        .map((e) => {
          const time = e.allDay
            ? "Toute la journée"
            : new Date(e.start).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
          return `${time} ${e.title}`;
        })
        .join(", ");
      parts.push(
        `${events.length} événement${events.length > 1 ? "s" : ""} aujourd'hui : ${preview}${events.length > 4 ? ", et d'autres" : ""}.`
      );
    }

    if (unread.count === 0) {
      parts.push("Boîte mail à jour, aucun message non lu.");
    } else {
      const senders = unread.samples.map((s) => s.from.split("<")[0].trim()).filter(Boolean).join(", ");
      parts.push(
        `${unread.count} email${unread.count > 1 ? "s" : ""} non lu${unread.count > 1 ? "s" : ""}${senders ? `, dont ${senders}` : ""}.`
      );
    }
  }

  if (tasks.length === 0) {
    parts.push("Aucune tâche en attente sur votre liste.");
  } else {
    const list = tasks.map((t) => t.title).join(", ");
    parts.push(`${tasks.length} tâche${tasks.length > 1 ? "s" : ""} à faire : ${list}.`);
  }

  parts.push("Bonne journée !");

  return capWords(parts.join(" "), MAX_WORDS);
}

export async function generateAndSaveMorningBrief(userId: string) {
  const content = await buildBriefText(userId);
  const date = todayKey();
  return prisma.morningBrief.upsert({
    where: { userId_date: { userId, date } },
    create: { userId, date, content },
    update: { content },
  });
}

export async function getTodaysBrief(userId: string) {
  return prisma.morningBrief.findUnique({ where: { userId_date: { userId, date: todayKey() } } });
}
