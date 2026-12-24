import { NextResponse } from "next/server";
import { auth } from "@/auth";

/**
 * Ensures the request is from an authenticated ADMIN user.
 * Returns `{ session }` or a `401`/`403` `NextResponse`.
 */
export async function requireAdminApiSession() {
  const session = await auth();

  if (!session?.user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
      session: null,
    };
  }

  if (session.user.role !== "ADMIN") {
    return {
      errorResponse: NextResponse.json(
        { error: "Forbidden: Admin access required" },
        { status: 403 }
      ),
      session: null,
    };
  }

  return { errorResponse: null, session };
}
