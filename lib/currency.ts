export type BaseCurrency = "GEL" | "EUR";
export type DisplayCurrency = "NATIVE" | "GEL" | "EUR" | "USD";

export const DISPLAY_CURRENCIES: readonly DisplayCurrency[] = [
  "NATIVE",
  "GEL",
  "EUR",
  "USD",
];

// Indicative reference rates for display conversion only (relative to 1 GEL).
const GEL_PER_UNIT: Record<"GEL" | "EUR" | "USD", number> = {
  GEL: 1,
  EUR: 2.95,
  USD: 2.75,
};

export function convertCurrencyAmount(
  amount: number,
  from: BaseCurrency,
  to: DisplayCurrency,
): { amount: number; currency: "GEL" | "EUR" | "USD"; isApproximate: boolean } {
  if (to === "NATIVE" || to === from) {
    return { amount, currency: from, isApproximate: false };
  }

  const amountInGel = amount * GEL_PER_UNIT[from];
  const converted = Math.round(amountInGel / GEL_PER_UNIT[to]);
  return {
    amount: converted,
    currency: to,
    isApproximate: true,
  };
}

export function formatCurrencyAmount(
  amount: number,
  currency: "GEL" | "EUR" | "USD",
): string {
  if (currency === "EUR") return `${amount} €`;
  if (currency === "USD") return `$${amount}`;
  return `${amount} ₾`;
}
