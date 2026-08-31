import { google } from "googleapis";
import { prisma } from "./prisma";

// Portées en lecture seule uniquement : le dashboard perso ne fait
// qu'afficher les événements et emails, jamais les modifier.
const SCOPES = [
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/userinfo.email",
];

function oauthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

export function getGoogleAuthUrl(state: string) {
  return oauthClient().generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
    state,
  });
}

// Échange le code d'autorisation contre les tokens et les sauvegarde pour
// l'utilisateur. Google n'envoie le refresh_token qu'au tout premier
// consentement : si l'utilisateur reconnecte son compte, on garde l'ancien.
export async function exchangeCodeAndSave(userId: string, code: string) {
  const client = oauthClient();
  const { tokens } = await client.getToken(code);
  client.setCredentials(tokens);

  const oauth2 = google.oauth2({ auth: client, version: "v2" });
  const { data: profile } = await oauth2.userinfo.get();

  const expiryDate = new Date(tokens.expiry_date ?? Date.now() + 3600_000);

  if (!tokens.refresh_token) {
    const existing = await prisma.googleAccount.findUnique({ where: { userId } });
    if (!existing) {
      throw new Error(
        "Google n'a pas renvoyé d'accès permanent. Révoquez l'accès sur myaccount.google.com puis réessayez."
      );
    }
    await prisma.googleAccount.update({
      where: { userId },
      data: {
        accessToken: tokens.access_token ?? existing.accessToken,
        expiryDate,
        googleEmail: profile.email ?? existing.googleEmail,
      },
    });
    return;
  }

  await prisma.googleAccount.upsert({
    where: { userId },
    create: {
      userId,
      googleEmail: profile.email ?? "",
      accessToken: tokens.access_token ?? "",
      refreshToken: tokens.refresh_token,
      expiryDate,
    },
    update: {
      googleEmail: profile.email ?? undefined,
      accessToken: tokens.access_token ?? undefined,
      refreshToken: tokens.refresh_token,
      expiryDate,
    },
  });
}

export async function isGoogleConnected(userId: string) {
  const account = await prisma.googleAccount.findUnique({ where: { userId } });
  return !!account;
}

async function getClientForUser(userId: string) {
  const account = await prisma.googleAccount.findUnique({ where: { userId } });
  if (!account) return null;

  const client = oauthClient();
  client.setCredentials({
    access_token: account.accessToken,
    refresh_token: account.refreshToken,
    expiry_date: account.expiryDate.getTime(),
  });

  // googleapis rafraîchit automatiquement le token expiré ; on persiste le
  // nouveau access_token pour éviter un aller-retour Google à chaque appel.
  client.on("tokens", (tokens) => {
    prisma.googleAccount
      .update({
        where: { userId },
        data: {
          ...(tokens.access_token && { accessToken: tokens.access_token }),
          ...(tokens.expiry_date && { expiryDate: new Date(tokens.expiry_date) }),
          ...(tokens.refresh_token && { refreshToken: tokens.refresh_token }),
        },
      })
      .catch(() => {});
  });

  return client;
}

export type TodayEvent = { id: string; title: string; start: string; allDay: boolean };

export async function getTodayEvents(userId: string): Promise<TodayEvent[]> {
  const client = await getClientForUser(userId);
  if (!client) return [];

  const calendar = google.calendar({ version: "v3", auth: client });
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

  const { data } = await calendar.events.list({
    calendarId: "primary",
    timeMin: startOfDay.toISOString(),
    timeMax: endOfDay.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 20,
  });

  return (data.items ?? []).map((e) => ({
    id: e.id ?? "",
    title: e.summary ?? "(Sans titre)",
    start: e.start?.dateTime ?? e.start?.date ?? "",
    allDay: !e.start?.dateTime,
  }));
}

export type UnreadEmail = { id: string; from: string; subject: string };

export async function getUnreadEmails(
  userId: string,
  maxSamples = 5
): Promise<{ count: number; samples: UnreadEmail[] }> {
  const client = await getClientForUser(userId);
  if (!client) return { count: 0, samples: [] };

  const gmail = google.gmail({ version: "v1", auth: client });
  const list = await gmail.users.messages.list({
    userId: "me",
    q: "is:unread in:inbox",
    maxResults: 50,
  });

  const ids = (list.data.messages ?? []).map((m) => m.id).filter((id): id is string => !!id);
  const count = list.data.resultSizeEstimate ?? ids.length;

  const samples: UnreadEmail[] = [];
  for (const id of ids.slice(0, maxSamples)) {
    const msg = await gmail.users.messages.get({
      userId: "me",
      id,
      format: "metadata",
      metadataHeaders: ["From", "Subject"],
    });
    const headers = msg.data.payload?.headers ?? [];
    const from = headers.find((h) => h.name === "From")?.value ?? "Expéditeur inconnu";
    const subject = headers.find((h) => h.name === "Subject")?.value ?? "(Sans objet)";
    samples.push({ id, from, subject });
  }

  return { count, samples };
}
