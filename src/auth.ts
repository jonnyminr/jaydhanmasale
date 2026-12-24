import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { authConfig } from "@/auth.config";
import { db } from "@/server/db";
import {
  checkLoginRateLimit,
  clearLoginFailures,
  extractClientIp,
  recordLoginFailure,
} from "@/server/rate-limit";
import {
  adminLoginSchema,
  otpLoginSchema,
  upsertVerifiedGoogleUser,
  verifyAdminCredentials,
  verifyPhoneOtp,
} from "@/server/services/auth-service";

class InvalidCredentialsError extends CredentialsSignin {
  code = "invalid_credentials";
}

class RateLimitedLoginError extends CredentialsSignin {
  code = "rate_limited";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
    Credentials({
      id: "phone-otp",
      name: "Phone OTP",
      credentials: {
        phone: { label: "Mobile Number", type: "tel" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials, request) {
        const parsed = otpLoginSchema.safeParse(credentials);
        if (!parsed.success) {
          throw new InvalidCredentialsError();
        }

        const phone = parsed.data.phone;
        const ip = extractClientIp(request.headers);

        const rateLimit = checkLoginRateLimit(ip, phone);
        if (!rateLimit.allowed) {
          throw new RateLimitedLoginError();
        }

        const user = await verifyPhoneOtp(phone, parsed.data.otp);
        if (!user) {
          recordLoginFailure(ip, phone);
          throw new InvalidCredentialsError();
        }

        clearLoginFailures(ip, phone);
        return user;
      },
    }),
    Credentials({
      id: "admin-credentials",
      name: "Admin Login",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = adminLoginSchema.safeParse(credentials);
        if (!parsed.success) {
          throw new InvalidCredentialsError();
        }

        const username = parsed.data.username.toLowerCase();
        const ip = extractClientIp(request.headers);

        const rateLimit = checkLoginRateLimit(ip, `admin:${username}`);
        if (!rateLimit.allowed) {
          throw new RateLimitedLoginError();
        }

        const admin = await verifyAdminCredentials(
          username,
          parsed.data.password
        );
        if (!admin) {
          recordLoginFailure(ip, `admin:${username}`);
          throw new InvalidCredentialsError();
        }

        clearLoginFailures(ip, `admin:${username}`);
        return admin;
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        const googleProfile = profile as
          | {
              email_verified?: boolean;
              email?: string;
              sub?: string;
              name?: string;
              picture?: string;
            }
          | undefined;

        if (!googleProfile?.email_verified || !googleProfile.email) {
          return false;
        }

        const googleId = googleProfile.sub ?? account.providerAccountId;
        if (!googleId) {
          return false;
        }

        const dbUser = await upsertVerifiedGoogleUser({
          email: googleProfile.email,
          googleId,
          name: googleProfile.name ?? user.name ?? null,
          image: googleProfile.picture ?? user.image ?? null,
        });

        user.id = dbUser.id;
        user.name = dbUser.name;
        user.email = dbUser.email;
        user.image = dbUser.image;
        user.phone = dbUser.phone;
        user.phoneVerified = dbUser.phoneVerified;
        user.username = dbUser.username;
        user.role = dbUser.role;
        user.locale = dbUser.locale;
        return true;
      }

      return true;
    },
    async jwt(params) {
      const token = await authConfig.callbacks.jwt(params);

      // Refresh JWT fields when session.update() is invoked (e.g., name completion or account merge)
      if (params.trigger === "update") {
        const sessionUpdate = params.session as
          | { survivingUserId?: string }
          | undefined;
        const lookupId = sessionUpdate?.survivingUserId || (token.id as string);

        if (lookupId) {
          const fresh = await db.user.findUnique({
            where: { id: lookupId },
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              phone: true,
              phoneVerifiedAt: true,
              username: true,
              role: true,
              locale: true,
            },
          });

          if (fresh) {
            token.id = fresh.id;
            token.name = fresh.name;
            token.email = fresh.email;
            token.picture = fresh.image;
            token.phone = fresh.phone;
            token.phoneVerified = Boolean(fresh.phoneVerifiedAt);
            token.username = fresh.username;
            token.role = fresh.role;
            token.locale = fresh.locale;
          }
        }
      }

      return token;
    },
  },
});
