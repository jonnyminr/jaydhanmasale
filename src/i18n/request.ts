import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

export const locales = ["en", "hi", "mr"] as const;
export type Locale = (typeof locales)[number];

export function isValidLocale(value: string | undefined | null): value is Locale {
  return Boolean(value && locales.includes(value as Locale));
}

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const saved = cookieStore.get("locale")?.value;
  const locale: Locale = isValidLocale(saved) ? saved : "en";

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
