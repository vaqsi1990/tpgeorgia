"use client";

import { useCurrency } from "@/components/CurrencyProvider";
import {
  convertCurrencyAmount,
  formatCurrencyAmount,
  type BaseCurrency,
} from "@/lib/currency";
import { useTranslations } from "next-intl";

type FormattedPriceProps = {
  amount: number;
  baseCurrency: BaseCurrency;
  nativeText: string;
};

export default function FormattedPrice({
  amount,
  baseCurrency,
  nativeText,
}: FormattedPriceProps) {
  const { currency } = useCurrency();
  const t = useTranslations("Currency");

  if (amount <= 0 || currency === "NATIVE" || currency === baseCurrency) {
    return <>{nativeText}</>;
  }

  const converted = convertCurrencyAmount(amount, baseCurrency, currency);
  const formatted = formatCurrencyAmount(converted.amount, converted.currency);

  return (
    <span title={`${nativeText} (${t("approxNote")})`}>
      ≈ {formatted}
    </span>
  );
}
