import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/server/rate-limit";
import {
  issuePhoneOtp,
  OtpRateLimitError,
  sendOtpSchema,
} from "@/server/services/auth-service";

const OTP_SEND_IP_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const OTP_SEND_IP_MAX = 15;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = sendOtpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Enter a valid 10-digit Indian mobile number",
        },
        { status: 400 }
      );
    }

    const ip = extractClientIp(request.headers);
    const ipRate = checkRateLimit(
      `otp-send-ip:${ip}`,
      OTP_SEND_IP_MAX,
      OTP_SEND_IP_WINDOW_MS
    );

    if (!ipRate.allowed) {
      return NextResponse.json(
        {
          error: "Too many OTP requests from this network. Please try again later.",
          retryAfterSeconds: ipRate.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    const result = await issuePhoneOtp(parsed.data.phone);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof OtpRateLimitError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          retryAfterSeconds: error.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    console.error("Send OTP error:", error);
    return NextResponse.json(
      { error: "Unable to send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
