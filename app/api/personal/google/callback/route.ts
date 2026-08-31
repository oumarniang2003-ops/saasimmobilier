import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { exchangeCodeAndSave } from "@/lib/google";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin;
  if (!session) return NextResponse.redirect(new URL("/login", appUrl));

  const userId = (session as any).userId;
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const cookieState = req.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("google_oauth_state="))
    ?.split("=")[1];

  const dest = new URL("/dashboard/perso", appUrl);

  if (!code || !state || !cookieState || state !== cookieState) {
    dest.searchParams.set("google_error", "1");
    const res = NextResponse.redirect(dest);
    res.cookies.delete("google_oauth_state");
    return res;
  }

  try {
    await exchangeCodeAndSave(userId, code);
    dest.searchParams.set("google_connected", "1");
  } catch {
    dest.searchParams.set("google_error", "1");
  }

  const res = NextResponse.redirect(dest);
  res.cookies.delete("google_oauth_state");
  return res;
}
