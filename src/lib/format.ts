/**
 * Format an amount stored in paise into Indian Rupee display string.
 * Example: 124900 paise -> "Rs. 1,249"
 */
export function formatInr(paise: number, options?: { showDecimals?: boolean }): string {
  const rupees = paise / 100;
  const showDecimals = options?.showDecimals ?? false;

  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(showDecimals ? rupees : Math.round(rupees));

  return `Rs. ${formatted}`;
}

/**
 * Format weight in grams cleanly for display (e.g., 50 -> "50g", 500 -> "500g", 1000 -> "1kg").
 */
export function formatWeight(grams: number): string {
  if (grams >= 1000 && grams % 1000 === 0) {
    return `${grams / 1000}kg`;
  }
  return `${grams}g`;
}
