import type { NextAuthConfig } from "next-auth";
import type { Role } from "@prisma/client";

const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;
const useSecureCookies =
  process.env.NEXTAUTH_URL?.startsWith("https://") ||
  process.env.VERCEL === "1";

/**
 * Edge-compatible Auth.js configuration (no Node-only imports like Prisma or bcrypt).
 * Used by middleware.ts and extended by src/auth.ts.
 */
export const authConfig = {
  secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
  trustHost: true,
  pages: {
    signIn: "/",
  },
  session: {
    strategy: "jwt",
    maxAge: THIRTY_DAYS_SECONDS,
  },
  jwt: {
    maxAge: THIRTY_DAYS_SECONDS,
  },
  cookies: {
    sessionToken: {
      name: useSecureCookies
        ? "__Secure-jaydhan.session-token"
        : "jaydhan.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: useSecureCookies,
        maxAge: THIRTY_DAYS_SECONDS,
      },
    },
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.name = user.name ?? null;
        token.email = user.email ?? null;
        token.picture = user.image ?? null;
        token.phone = user.phone ?? null;
        token.phoneVerified = Boolean(user.phoneVerified);
        token.username = user.username ?? null;
        token.role = user.role;
        token.locale = user.locale ?? "en";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.name = (token.name as string | null) ?? null;
        if (typeof token.email === "string") {
          session.user.email = token.email;
        }
        session.user.image = (token.picture as string | null) ?? null;
        session.user.phone = (token.phone as string | null) ?? null;
        session.user.phoneVerified = Boolean(token.phoneVerified);
        session.user.username = (token.username as string | null) ?? null;
        session.user.role = token.role as Role;
        session.user.locale = (token.locale as string | undefined) ?? "en";
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
