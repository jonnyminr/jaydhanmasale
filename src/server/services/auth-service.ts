import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/server/db";

export const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");

export const sendOtpSchema = z.object({
  phone: indianPhoneSchema,
});

export const otpLoginSchema = z.object({
  phone: indianPhoneSchema,
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit OTP"),
});

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1, "Username is required").max(64),
  password: z.string().min(1, "Password is required").max(128),
});

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
const MAX_OTP_ATTEMPTS = 5;
const MAX_OTP_PER_PHONE_PER_HOUR = 5;

function getOtpHmacSecret(): string {
  return (
    process.env.NEXTAUTH_SECRET ??
    process.env.AUTH_SECRET ??
    "jaydhan-dev-otp-hmac-secret"
  );
}

export function hashOtpHmac(phone: string, code: string): string {
  return crypto
    .createHmac("sha256", getOtpHmacSecret())
    .update(`${phone}:${code}`)
    .digest("hex");
}

function safeHexEqual(aHex: string, bHex: string): boolean {
  if (aHex.length !== bHex.length) return false;
  try {
    return crypto.timingSafeEqual(
      Buffer.from(aHex, "hex"),
      Buffer.from(bHex, "hex")
    );
  } catch {
    return false;
  }
}

export class OtpRateLimitError extends Error {
  retryAfterSeconds: number;
  code: "RESEND_COOLDOWN" | "HOURLY_LIMIT";

  constructor(
    code: "RESEND_COOLDOWN" | "HOURLY_LIMIT",
    retryAfterSeconds: number,
    message: string
  ) {
    super(message);
    this.name = "OtpRateLimitError";
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/**
 * Generates and stores an HMAC-hashed 6-digit OTP for any valid Indian mobile number.
 * Returns identical response metadata regardless of whether the phone already has a User row.
 */
export async function issuePhoneOtp(phone: string) {
  const normalizedPhone = phone.trim();
  const now = new Date();

  const latestUnused = await db.otpCode.findFirst({
    where: { phone: normalizedPhone, usedAt: null },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });

  if (latestUnused) {
    const elapsedMs = now.getTime() - latestUnused.createdAt.getTime();
    if (elapsedMs < RESEND_COOLDOWN_MS) {
      const waitSec = Math.max(
        1,
        Math.ceil((RESEND_COOLDOWN_MS - elapsedMs) / 1000)
      );
      throw new OtpRateLimitError(
        "RESEND_COOLDOWN",
        waitSec,
        `Please wait ${waitSec}s before requesting another OTP.`
      );
    }
  }

  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const recentCount = await db.otpCode.count({
    where: {
      phone: normalizedPhone,
      createdAt: { gte: oneHourAgo },
    },
  });

  if (recentCount >= MAX_OTP_PER_PHONE_PER_HOUR) {
    throw new OtpRateLimitError(
      "HOURLY_LIMIT",
      3600,
      "Too many OTP requests for this number. Please try again after an hour."
    );
  }

  // Invalidate any previous unused OTPs for this phone
  await db.otpCode.updateMany({
    where: { phone: normalizedPhone, usedAt: null },
    data: { usedAt: now },
  });

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = hashOtpHmac(normalizedPhone, code);

  await db.otpCode.create({
    data: {
      phone: normalizedPhone,
      codeHash,
      expiresAt: new Date(now.getTime() + OTP_EXPIRY_MS),
    },
  });

  if (process.env.NODE_ENV === "development") {
    console.info(`[DEV OTP] Phone +91 ${normalizedPhone} -> OTP ${code}`);
  }

  return {
    sent: true as const,
    expiresInSeconds: OTP_EXPIRY_MS / 1000,
    resendInSeconds: RESEND_COOLDOWN_MS / 1000,
  };
}

/**
 * Validates the latest unexpired OTP for a phone number (consumes OTP on success).
 * Does NOT create or mutate User records by itself (useful both for login and checkout phone verification).
 */
export async function consumePhoneOtp(
  phone: string,
  otp: string
): Promise<boolean> {
  const normalizedPhone = phone.trim();
  const cleanOtp = otp.trim();

  const latestOtp = await db.otpCode.findFirst({
    where: {
      phone: normalizedPhone,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!latestOtp || latestOtp.attempts >= MAX_OTP_ATTEMPTS) {
    return false;
  }

  const expectedHash = hashOtpHmac(normalizedPhone, cleanOtp);
  const matches = safeHexEqual(expectedHash, latestOtp.codeHash);

  if (!matches) {
    await db.otpCode.update({
      where: { id: latestOtp.id },
      data: { attempts: { increment: 1 } },
    });
    return false;
  }

  await db.otpCode.update({
    where: { id: latestOtp.id },
    data: { usedAt: new Date() },
  });

  return true;
}

/**
 * Verifies phone OTP and signs in existing user OR creates a new customer User row.
 */
export async function verifyPhoneOtp(
  phone: string,
  otp: string,
  defaultLocale = "en"
) {
  const normalizedPhone = phone.trim();
  const valid = await consumePhoneOtp(normalizedPhone, otp);
  if (!valid) {
    return null;
  }

  const now = new Date();
  const existing = await db.user.findUnique({
    where: { phone: normalizedPhone },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      image: true,
      username: true,
      role: true,
      locale: true,
    },
  });

  if (existing) {
    const updated = await db.user.update({
      where: { id: existing.id },
      data: { phoneVerifiedAt: now },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        image: true,
        username: true,
        role: true,
        locale: true,
        phoneVerifiedAt: true,
      },
    });

    return {
      id: updated.id,
      name: updated.name,
      phone: updated.phone,
      email: updated.email,
      image: updated.image,
      username: updated.username,
      role: updated.role,
      locale: updated.locale,
      phoneVerified: Boolean(updated.phoneVerifiedAt),
    };
  }

  const created = await db.user.create({
    data: {
      phone: normalizedPhone,
      phoneVerifiedAt: now,
      role: "CUSTOMER",
      locale: defaultLocale,
    },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      image: true,
      username: true,
      role: true,
      locale: true,
      phoneVerifiedAt: true,
    },
  });

  return {
    id: created.id,
    name: created.name,
    phone: created.phone,
    email: created.email,
    image: created.image,
    username: created.username,
    role: created.role,
    locale: created.locale,
    phoneVerified: Boolean(created.phoneVerifiedAt),
  };
}

/**
 * Admin-only username + password verification. Customers cannot log in with passwords.
 */
export async function verifyAdminCredentials(
  username: string,
  password: string
) {
  const normalizedUsername = username.trim().toLowerCase();

  const user = await db.user.findFirst({
    where: {
      username: normalizedUsername,
      role: "ADMIN",
    },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      image: true,
      username: true,
      passwordHash: true,
      role: true,
      locale: true,
      phoneVerifiedAt: true,
    },
  });

  if (!user || !user.passwordHash) {
    return null;
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    image: user.image,
    username: user.username,
    role: user.role,
    locale: user.locale,
    phoneVerified: Boolean(user.phoneVerifiedAt),
  };
}

/**
 * Upserts a user authenticated via Google with `email_verified === true`.
 */
export async function upsertVerifiedGoogleUser(params: {
  email: string;
  googleId: string;
  name?: string | null;
  image?: string | null;
  locale?: string;
}) {
  const normalizedEmail = params.email.trim().toLowerCase();
  const now = new Date();

  const existing = await db.user.findFirst({
    where: {
      OR: [{ googleId: params.googleId }, { email: normalizedEmail }],
    },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      image: true,
      username: true,
      role: true,
      locale: true,
      emailVerifiedAt: true,
      phoneVerifiedAt: true,
    },
  });

  if (existing) {
    const updated = await db.user.update({
      where: { id: existing.id },
      data: {
        googleId: params.googleId,
        email: normalizedEmail,
        emailVerifiedAt: existing.emailVerifiedAt ?? now,
        image: params.image ?? existing.image,
        name: existing.name ?? (params.name?.trim() || null),
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        image: true,
        username: true,
        role: true,
        locale: true,
        phoneVerifiedAt: true,
      },
    });

    return {
      id: updated.id,
      name: updated.name,
      phone: updated.phone,
      email: updated.email,
      image: updated.image,
      username: updated.username,
      role: updated.role,
      locale: updated.locale,
      phoneVerified: Boolean(updated.phoneVerifiedAt),
    };
  }

  const created = await db.user.create({
    data: {
      email: normalizedEmail,
      googleId: params.googleId,
      name: params.name?.trim() || null,
      image: params.image ?? null,
      emailVerifiedAt: now,
      role: "CUSTOMER",
      locale: params.locale ?? "en",
    },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      image: true,
      username: true,
      role: true,
      locale: true,
      phoneVerifiedAt: true,
    },
  });

  return {
    id: created.id,
    name: created.name,
    phone: created.phone,
    email: created.email,
    image: created.image,
    username: created.username,
    role: created.role,
    locale: created.locale,
    phoneVerified: Boolean(created.phoneVerifiedAt),
  };
}

export class InvalidPhoneOtpError extends Error {
  constructor(message = "Invalid or expired OTP. Please check and try again.") {
    super(message);
    this.name = "InvalidPhoneOtpError";
  }
}

/**
 * Verifies a 6-digit OTP for the signed-in user (e.g. Google user before checkout)
 * and links the verified mobile number.
 * If another account already holds that phone, the user has proven ownership of
 * both accounts, so we atomically merge addresses, orders, and custom blends into
 * the surviving account and delete the duplicate inside one database transaction.
 */
export async function verifyAndLinkPhoneForUser(
  currentUserId: string,
  phone: string,
  otp: string
) {
  const normalizedPhone = phone.trim();
  const valid = await consumePhoneOtp(normalizedPhone, otp);
  if (!valid) {
    throw new InvalidPhoneOtpError();
  }

  const now = new Date();

  return db.$transaction(async (tx) => {
    const currentUser = await tx.user.findUniqueOrThrow({
      where: { id: currentUserId },
      select: {
        id: true,
        name: true,
        username: true,
        passwordHash: true,
        role: true,
        phone: true,
        addresses: {
          where: { isDefault: true },
          select: { id: true },
        },
      },
    });

    const otherUser = await tx.user.findUnique({
      where: { phone: normalizedPhone },
      select: {
        id: true,
        name: true,
        username: true,
        passwordHash: true,
        role: true,
      },
    });

    if (!otherUser || otherUser.id === currentUser.id) {
      const updated = await tx.user.update({
        where: { id: currentUser.id },
        data: {
          phone: normalizedPhone,
          phoneVerifiedAt: now,
        },
        select: {
          id: true,
          name: true,
          phone: true,
          phoneVerifiedAt: true,
        },
      });

      return {
        verified: true as const,
        merged: false,
        survivingUserId: updated.id,
        phone: updated.phone ?? normalizedPhone,
        phoneVerified: Boolean(updated.phoneVerifiedAt),
      };
    }

    const survivorHasDefaultAddress = currentUser.addresses.length > 0;
    if (survivorHasDefaultAddress) {
      await tx.address.updateMany({
        where: { userId: otherUser.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    await tx.address.updateMany({
      where: { userId: otherUser.id },
      data: { userId: currentUser.id },
    });

    await tx.order.updateMany({
      where: { userId: otherUser.id },
      data: { userId: currentUser.id },
    });

    await tx.customBlend.updateMany({
      where: { userId: otherUser.id },
      data: { userId: currentUser.id },
    });

    // Delete duplicate first so unique constraints on phone/username are freed
    await tx.user.delete({
      where: { id: otherUser.id },
    });

    const mergedRole =
      currentUser.role === "ADMIN" || otherUser.role === "ADMIN"
        ? "ADMIN"
        : "CUSTOMER";

    const updated = await tx.user.update({
      where: { id: currentUser.id },
      data: {
        phone: normalizedPhone,
        phoneVerifiedAt: now,
        name: currentUser.name ?? otherUser.name ?? null,
        username: currentUser.username ?? otherUser.username ?? null,
        passwordHash: currentUser.passwordHash ?? otherUser.passwordHash ?? null,
        role: mergedRole,
      },
      select: {
        id: true,
        phone: true,
        phoneVerifiedAt: true,
      },
    });

    return {
      verified: true as const,
      merged: true,
      survivingUserId: updated.id,
      phone: updated.phone ?? normalizedPhone,
      phoneVerified: Boolean(updated.phoneVerifiedAt),
    };
  });
}
