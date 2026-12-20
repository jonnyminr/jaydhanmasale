import crypto from "crypto";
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

export const passwordLoginSchema = z.object({
  phone: indianPhoneSchema,
  password: z.string().min(1).max(128),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(80),
  phone: indianPhoneSchema,
  email: z.string().trim().email("Valid email required").optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  locale: z.enum(["en", "hi", "mr"]).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OTP_ATTEMPTS = 5;

export async function issuePhoneOtp(phone: string) {
  const normalizedPhone = phone.trim();

  const user = await db.user.findUnique({
    where: { phone: normalizedPhone },
    select: { id: true, name: true, phone: true },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  // Invalidate any previous unused OTPs for this phone
  await db.otpCode.updateMany({
    where: { phone: normalizedPhone, usedAt: null },
    data: { usedAt: new Date() },
  });

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = await bcrypt.hash(code, 10);

  await db.otpCode.create({
    data: {
      phone: normalizedPhone,
      codeHash,
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
    },
  });

  // In production, plug your SMS gateway (MSG91 / Twilio / Fast2SMS) here using SMS_API_KEY.
  const hasSmsGateway = Boolean(process.env.SMS_API_KEY);
  if (!hasSmsGateway) {
    console.info(`[DEV OTP] Phone ${normalizedPhone} -> OTP ${code}`);
  }

  return {
    sent: true,
    expiresInSeconds: OTP_EXPIRY_MS / 1000,
    devOtp: hasSmsGateway ? undefined : code,
  };
}

export async function verifyPhoneOtp(phone: string, otp: string) {
  const normalizedPhone = phone.trim();

  const user = await db.user.findUnique({
    where: { phone: normalizedPhone },
    select: {
      id: true,
      name: true,
      phone: true,
      username: true,
      role: true,
      locale: true,
    },
  });

  if (!user) {
    return null;
  }

  const latestOtp = await db.otpCode.findFirst({
    where: {
      phone: normalizedPhone,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!latestOtp || latestOtp.attempts >= MAX_OTP_ATTEMPTS) {
    return null;
  }

  const matches = await bcrypt.compare(otp.trim(), latestOtp.codeHash);
  if (!matches) {
    await db.otpCode.update({
      where: { id: latestOtp.id },
      data: { attempts: { increment: 1 } },
    });
    return null;
  }

  await db.otpCode.update({
    where: { id: latestOtp.id },
    data: { usedAt: new Date() },
  });

  return user;
}

export async function verifyPhonePassword(phone: string, password: string) {
  const normalizedPhone = phone.trim();

  const user = await db.user.findUnique({
    where: { phone: normalizedPhone },
    select: {
      id: true,
      name: true,
      phone: true,
      username: true,
      passwordHash: true,
      role: true,
      locale: true,
    },
  });

  if (!user) {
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
    username: user.username,
    role: user.role,
    locale: user.locale,
  };
}

export async function createCustomerAccount(input: RegisterInput) {
  const parsed = registerSchema.parse(input);

  const existingPhone = await db.user.findUnique({
    where: { phone: parsed.phone },
    select: { id: true },
  });

  if (existingPhone) {
    throw new Error("PHONE_TAKEN");
  }

  if (parsed.email) {
    const existingEmail = await db.user.findUnique({
      where: { email: parsed.email },
      select: { id: true },
    });
    if (existingEmail) {
      throw new Error("EMAIL_TAKEN");
    }
  }

  const passwordHash = await bcrypt.hash(parsed.password, 12);

  return db.user.create({
    data: {
      name: parsed.name,
      phone: parsed.phone,
      email: parsed.email || null,
      passwordHash,
      role: "CUSTOMER",
      locale: parsed.locale ?? "en",
    },
    select: {
      id: true,
      name: true,
      phone: true,
      role: true,
      locale: true,
    },
  });
}
