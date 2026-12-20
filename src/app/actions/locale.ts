"use server";

import { cookies } from "next/headers";
import { auth } from "@/auth";
import { isValidLocale, type Locale } from "@/i18n/request";
import { db } from "@/server/db";

export async function setLocale(locale: Locale) {
  const safeLocale: Locale = isValidLocale(locale) ? locale : "en";
  const cookieStore = await cookies();
  cookieStore.set("locale", safeLocale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  // Persist user's preferred language for emails and notifications when signed in
  try {
    const session = await auth();
    if (session?.user?.id) {
      await db.user.update({
        where: { id: session.user.id },
        data: { locale: safeLocale },
      });
    }
  } catch (error) {
    console.error("Failed to save user locale:", error);
  }
}
