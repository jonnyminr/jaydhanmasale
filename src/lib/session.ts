import { auth } from "@/auth";

/**
 * Safely reads the current Auth.js session in Server Components.
 * Returns null gracefully if called during static build without env secrets.
 */
export async function getOptionalSession() {
  if (!process.env.NEXTAUTH_SECRET && !process.env.AUTH_SECRET) {
    return null;
  }
  try {
    return await auth();
  } catch {
    return null;
  }
}
