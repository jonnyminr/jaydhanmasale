import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import {
  checkLoginRateLimit,
  clearLoginFailures,
  extractClientIp,
  recordLoginFailure,
} from "@/server/rate-limit";
import {
  otpLoginSchema,
  passwordLoginSchema,
  verifyPhoneOtp,
  verifyPhonePassword,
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
    Credentials({
      name: "Phone OTP",
      credentials: {
        phone: { label: "Mobile Number", type: "tel" },
        otp: { label: "OTP", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const otpParsed = otpLoginSchema.safeParse(credentials);
        const pwdParsed = passwordLoginSchema.safeParse(credentials);

        if (!otpParsed.success && !pwdParsed.success) {
          throw new InvalidCredentialsError();
        }

        const phone = otpParsed.success
          ? otpParsed.data.phone
          : pwdParsed.success
            ? pwdParsed.data.password && pwdParsed.data.phone
            : "";
        const ip = extractClientIp(request.headers);

        const rateLimit = checkLoginRateLimit(ip, phone);
        if (!rateLimit.allowed) {
          throw new RateLimitedLoginError();
        }

        const user = otpParsed.success
          ? await verifyPhoneOtp(phone, otpParsed.data.otp)
          : pwdParsed.success
            ? await verifyPhonePassword(phone, pwdParsed.data.password)
            : null;

        if (!user) {
          recordLoginFailure(ip, phone);
          throw new InvalidCredentialsError();
        }

        clearLoginFailures(ip, phone);
        return user;
      },
    }),
  ],
});
