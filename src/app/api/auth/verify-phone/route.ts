import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { checkLoginRateLimit, clearLoginFailures, extractClientIp, recordLoginFailure } from "@/server/rate-limit";
import {
  InvalidPhoneOtpError,
  otpLoginSchema,
  verifyAndLinkPhoneForUser,
} from "@/server/services/auth-service";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = otpLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid phone or OTP" },
        { status: 400 }
      );
    }

    const ip = extractClientIp(request.headers);
    const rateKey = `verify-phone:${session.user.id}:${parsed.data.phone}`;
    const rateLimit = checkLoginRateLimit(ip, rateKey);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: "Too many verification attempts. Please wait 15 minutes.",
          retryAfterSeconds: rateLimit.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    try {
      const result = await verifyAndLinkPhoneForUser(
        session.user.id,
        parsed.data.phone,
        parsed.data.otp
      );
      clearLoginFailures(ip, rateKey);
      return NextResponse.json(result, { status: 200 });
    } catch (err) {
      if (err instanceof InvalidPhoneOtpError) {
        recordLoginFailure(ip, rateKey);
        return NextResponse.json({ error: err.message }, { status: 400 });
      }
      throw err;
    }
  } catch (error) {
    console.error("Verify phone error:", error);
    return NextResponse.json(
      { error: "Unable to verify mobile number right now." },
      { status: 500 }
    );
  }
}
