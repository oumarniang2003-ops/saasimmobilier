import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import type { NextAuthOptions } from "next-auth";

// Multi-tenant : chaque requête Prisma de l'app doit être filtrée par
// session.agencyId, pour isoler complètement les données d'une agence
// de celles d'une autre.

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { agency: true },
        });
        if (!user) return null;

        const valid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          agencyId: user.agencyId,
          agencyName: user.agency.name,
        };
      },
    }),
    // Compte admin unique (vous) : permet d'accéder à /admin pour gérer
    // manuellement l'accès des agences tant que le paiement en ligne n'est
    // pas intégré. Le mot de passe est stocké côté serveur (ADMIN_PASSWORD),
    // jamais en base.
    CredentialsProvider({
      id: "admin",
      name: "Admin",
      credentials: {
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.password || !process.env.ADMIN_PASSWORD) return null;
        if (credentials.password !== process.env.ADMIN_PASSWORD) return null;

        return { id: "admin", name: "Administrateur", isSuperAdmin: true };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = (user as any).id;
        token.agencyId = (user as any).agencyId;
        token.agencyName = (user as any).agencyName;
        token.isSuperAdmin = (user as any).isSuperAdmin ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      (session as any).userId = token.userId;
      (session as any).agencyId = token.agencyId;
      (session as any).agencyName = token.agencyName;
      (session as any).isSuperAdmin = token.isSuperAdmin ?? false;
      return session;
    },
  },
};
