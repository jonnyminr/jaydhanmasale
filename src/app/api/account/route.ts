import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/server/db";

const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80),
  locale: z.enum(["en", "hi", "mr"]).optional(),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        phone: true,
        phoneVerifiedAt: true,
        email: true,
        emailVerifiedAt: true,
        role: true,
        locale: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        ...user,
        phoneVerified: Boolean(user.phoneVerifiedAt),
        emailVerified: Boolean(user.emailVerifiedAt),
      },
    });
  } catch (error) {
    console.error("Get account error:", error);
    return NextResponse.json(
      { error: "Unable to load profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile input" },
        { status: 400 }
      );
    }

    // Security rule: never store an unverified email via profile update.
    // Email is set only from verified Google OAuth.
    const updated = await db.user.update({
      where: { id: session.user.id },
      data: {
        name: parsed.data.name,
        ...(parsed.data.locale ? { locale: parsed.data.locale } : {}),
      },
      select: {
        id: true,
        name: true,
        phone: true,
        phoneVerifiedAt: true,
        email: true,
        role: true,
        locale: true,
      },
    });

    return NextResponse.json({
      user: {
        ...updated,
        phoneVerified: Boolean(updated.phoneVerifiedAt),
      },
    });
  } catch (error) {
    console.error("Update account error:", error);
    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}
