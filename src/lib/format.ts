/**
 * Format an amount stored in paise into Indian Rupee display string.
 * Always keeps Western digits (en-IN) across English, Hindi, and Marathi.
 */
export function formatInr(
  paise: number,
  options?: { showDecimals?: boolean }
): string {
  const rupees = paise / 100;
  const showDecimals = options?.showDecimals ?? false;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(showDecimals ? rupees : Math.round(rupees));
}

/**
 * Format weight in grams cleanly for display (e.g., 100 -> "100g", 1000 -> "1kg").
 * Keeps Western digits; optional locale renders localized unit suffixes.
 */
export function formatWeight(grams: number, locale = "en"): string {
  if (grams >= 1000 && grams % 1000 === 0) {
    const kg = grams / 1000;
    if (locale === "hi") return `${kg} किग्रा`;
    if (locale === "mr") return `${kg} किग्रॅ`;
    return `${kg}kg`;
  }
  if (locale === "hi") return `${grams} ग्राम`;
  if (locale === "mr") return `${grams} ग्रॅम`;
  return `${grams}g`;
}

/**
 * Format an ISO date or Date with Western digits in the requested locale.
 */
export function formatDateLocalized(
  date: Date | string,
  locale = "en",
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  }
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const intlLocale =
    locale === "hi"
      ? "hi-IN-u-nu-latn"
      : locale === "mr"
        ? "mr-IN-u-nu-latn"
        : "en-IN";
  return new Intl.DateTimeFormat(intlLocale, options).format(d);
}
