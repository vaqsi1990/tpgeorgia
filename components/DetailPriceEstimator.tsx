"use client";

import { useCurrency } from "@/components/CurrencyProvider";
import TripSaveButton from "@/components/TripSaveButton";
import { useTripBuilder } from "@/components/TripBuilderProvider";
import { Link } from "@/i18n/navigation";
import {
  convertCurrencyAmount,
  formatCurrencyAmount,
  type BaseCurrency,
} from "@/lib/currency";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { FaUsers } from "react-icons/fa";

type DetailPriceEstimatorProps = {
  itemId: string;
  bookingType: "tour" | "excursion";
  title: string;
  itemHref: string;
  bookHref: string;
  bookLabel: string;
  priceFrom: number;
  baseCurrency: BaseCurrency;
  minPeople?: number;
  subtitle?: string;
};

export default function DetailPriceEstimator({
  itemId,
  bookingType,
  title,
  itemHref,
  bookHref,
  bookLabel,
  priceFrom,
  baseCurrency,
  minPeople = 1,
  subtitle,
}: DetailPriceEstimatorProps) {
  const t = useTranslations("Calendar");
  const { currency } = useCurrency();
  const { travelers: globalTravelers, setTravelers: setGlobalTravelers } =
    useTripBuilder();
  const [localOverride, setLocalOverride] = useState<number | null>(null);

  const effectiveMin = Math.max(1, minPeople);
  const travelers = Math.max(effectiveMin, localOverride ?? globalTravelers);

  function updateCount(next: number) {
    const clamped = Math.min(30, Math.max(effectiveMin, next));
    setLocalOverride(clamped);
    if (clamped <= 20) {
      setGlobalTravelers(clamped);
    }
  }

  const perPersonConverted =
    priceFrom > 0
      ? convertCurrencyAmount(priceFrom, baseCurrency, currency)
      : null;
  const totalConverted =
    priceFrom > 0
      ? convertCurrencyAmount(priceFrom * travelers, baseCurrency, currency)
      : null;

  const targetBookHref = `${bookHref}?people=${travelers}`;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[#0f4f4f]/15 bg-[#0f4f4f]/[0.03] p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-[#0f4f4f]">
            <FaUsers className="size-3.5" aria-hidden />
            {t("estimateTitle")}
          </span>
          <div className="flex items-center gap-1.5 rounded-xl border border-black/15 bg-white px-1.5 py-0.5">
            <button
              type="button"
              onClick={() => updateCount(travelers - 1)}
              disabled={travelers <= effectiveMin}
              aria-label="-"
              className="flex size-7 items-center justify-center rounded-lg text-base font-semibold text-black/75 transition-colors hover:bg-black/5 disabled:opacity-35"
            >
              −
            </button>
            <span className="min-w-[2ch] text-center text-[14px] font-semibold text-black tabular-nums">
              {travelers}
            </span>
            <button
              type="button"
              onClick={() => updateCount(travelers + 1)}
              aria-label="+"
              className="flex size-7 items-center justify-center rounded-lg text-base font-semibold text-black/75 transition-colors hover:bg-black/5"
            >
              +
            </button>
          </div>
        </div>

        {perPersonConverted && totalConverted ? (
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-black/8 pt-3">
            <div>
              <p className="text-[12px] text-black/60">{t("perPersonLabel")}</p>
              <p className="font-afacad text-lg font-bold text-black">
                {perPersonConverted.isApproximate ? "~" : ""}
                {formatCurrencyAmount(
                  perPersonConverted.amount,
                  perPersonConverted.currency,
                )}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[12px] text-black/60">
                {t("totalForGroup", { count: travelers })}
              </p>
              <p className="font-afacad text-lg font-bold text-[#0f4f4f]">
                {totalConverted.isApproximate ? "~" : ""}
                {formatCurrencyAmount(
                  totalConverted.amount,
                  totalConverted.currency,
                )}
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-2.5 border-t border-black/8 pt-2.5 text-[13px] text-black/70">
            {t("priceOnRequest")}
          </p>
        )}
      </div>

      <Link
        href={targetBookHref}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] py-3.5 text-[16px] font-medium text-white shadow-[0_4px_20px_rgba(220,38,38,0.28)] transition-all hover:bg-[#B91C1C] md:text-[18px]"
      >
        {priceFrom > 0
          ? `${bookLabel} (${travelers})`
          : t("bookForTravelers", { count: travelers })}
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path
            d="M5 12h14M13 6l6 6-6 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>

      <TripSaveButton
        item={{
          id: itemId,
          type: bookingType,
          title,
          href: itemHref,
          priceFrom,
          baseCurrency,
          subtitle,
        }}
      />
    </div>
  );
}
