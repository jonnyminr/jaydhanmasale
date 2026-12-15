import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/server/rate-limit";
import {
  issuePhoneOtp,
  sendOtpSchema,
} from "@/server/services/auth-service";

const OTP_SEND_WINDOW_MS = 15 * 60 * 1000;
const OTP_SEND_MAX = 5;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = sendOtpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Enter a valid 10-digit mobile number" },
        { status: 400 }
      );
    }

    const ip = extractClientIp(request.headers);
    const rate = checkRateLimit(
      `otp-send:${ip}:${parsed.data.phone}`,
      OTP_SEND_MAX,
      OTP_SEND_WINDOW_MS
    );

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many OTP requests. Please wait 15 minutes and try again." },
        { status: 429 }
      );
    }

    const result = await issuePhoneOtp(parsed.data.phone);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof Error && error.message === "USER_NOT_FOUND") {
      return NextResponse.json(
        { error: "No account found with this mobile number. Please create an account first." },
        { status: 404 }
      );
    }

    console.error("Send OTP error:", error);
    return NextResponse.json(
      { error: "Unable to send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
