/** Shared minor-unit money formatting for cellar, list, and purchasing surfaces. */

export type FormatMoneyOptions = {
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
};

function currencyCode(currency: unknown): string {
  return typeof currency === "string" && /^[A-Z]{3}$/.test(currency) ? currency : "USD";
}

function majorUnits(minorUnits: unknown): number {
  return Number(minorUnits || 0) / 100;
}

/**
 * Format integer minor units (cents) as a currency string.
 * Invalid or missing currency codes fall back to USD. Nullish amounts format as zero.
 * Optional `options` preserve the fraction-digit and locale choices of the former local helpers.
 */
export function formatMoney(minorUnits: unknown, currency?: unknown, options?: FormatMoneyOptions): string {
  const code = currencyCode(currency);
  const major = majorUnits(minorUnits);
  const formatOptions: Intl.NumberFormatOptions = { style: "currency", currency: code };
  if (options?.minimumFractionDigits !== undefined) {
    formatOptions.minimumFractionDigits = options.minimumFractionDigits;
  }
  if (options?.maximumFractionDigits !== undefined) {
    formatOptions.maximumFractionDigits = options.maximumFractionDigits;
  }
  if (options?.locale) {
    return new Intl.NumberFormat(options.locale, formatOptions).format(major);
  }
  return major.toLocaleString(undefined, formatOptions);
}
