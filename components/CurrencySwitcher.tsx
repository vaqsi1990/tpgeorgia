"use client";

import { useCurrency } from "@/components/CurrencyProvider";
import type { DisplayCurrency } from "@/lib/currency";
import { useTranslations } from "next-intl";

const CURRENCY_OPTIONS: { value: DisplayCurrency; short: string }[] = [
  { value: "NATIVE", short: "GEL/€" },
  { value: "GEL", short: "GEL" },
  { value: "EUR", short: "EUR" },
  { value: "USD", short: "USD" },
];

export function CurrencySwitcher({
  variant = "header",
}: {
  variant?: "header" | "mobile";
}) {
  const { currency, setCurrency } = useCurrency();
  const t = useTranslations("Currency");

  if (variant === "mobile") {
    return (
      <div className="w-full">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-black/50">
          {t("label")}
        </p>
        <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={t("label")}>
          {CURRENCY_OPTIONS.map((opt) => {
            const active = currency === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setCurrency(opt.value)}
                className={`rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "border-brand/30 bg-brand/10 text-black"
                    : "border-black/10 bg-white text-black/75 hover:bg-brand/5"
                }`}
              >
                {opt.value === "NATIVE" ? t("native") : opt.short}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className="inline-flex h-9 items-center rounded-full border border-black/15 bg-white/80 p-0.5"
      role="group"
      aria-label={t("label")}
      title={t("approxNote")}
    >
      {(["NATIVE", "GEL", "EUR", "USD"] as const).map((val) => {
        const active = currency === val;
        const label = val === "NATIVE" ? "Auto" : val;
        return (
          <button
            key={val}
            type="button"
            aria-pressed={active}
            onClick={() => setCurrency(val)}
            className={`rounded-full px-2 py-1 text-[11px] font-semibold transition-colors ${
              active
                ? "bg-[#0f4f4f] text-white"
                : "text-black/70 hover:text-black"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
