"use client";

import { useCurrency } from "@/components/CurrencyProvider";
import { useTripBuilder } from "@/components/TripBuilderProvider";
import {
  transferAirports,
  transferRoutesByAirport,
  transferVehicles,
  type TransferAirport,
  type TransferVehicle,
} from "@/data/transfers";
import { Link, usePathname } from "@/i18n/navigation";
import {
  convertCurrencyAmount,
  formatCurrencyAmount,
} from "@/lib/currency";
import { buildWhatsAppUrl } from "@/lib/whatsapp-booking";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { FaBookmark, FaCheck, FaExchangeAlt, FaUsers, FaWhatsapp } from "react-icons/fa";
import { MdAccessTime, MdDirectionsCar, MdFlightLand, MdLocationOn } from "react-icons/md";

const ROUTE_DRIVE_TIMES: Record<string, string> = {
  "batumi-airport-batumi": "15–20 min",
  "batumi-airport-kobuleti": "45 min",
  "batumi-airport-ureki": "1h 15m",
  "batumi-airport-tbilisi": "5h 30m",
  "kutaisi-airport-kobuleti": "2h 00m",
  "kutaisi-airport-batumi": "2h 15m",
  "kutaisi-airport-tbilisi": "3h 30m",
};

const VEHICLE_MAX_SEATS: Record<TransferVehicle, number> = {
  sedan: 3,
  minivan: 7,
  sprinter: 20,
};

function recommendedVehicleForPassengers(count: number): TransferVehicle {
  if (count <= 3) return "sedan";
  if (count <= 7) return "minivan";
  return "sprinter";
}

type TransferCalculatorProps = {
  compact?: boolean;
};

export default function TransferCalculator({
  compact = false,
}: TransferCalculatorProps) {
  const t = useTranslations("TransferCalc");
  const tTransfers = useTranslations("Transfers");
  const pathname = usePathname();
  const { currency } = useCurrency();
  const { addItem, hasItem } = useTripBuilder();

  const [airport, setAirport] = useState<TransferAirport>("batumi");
  const availableRoutes = transferRoutesByAirport[airport];
  const [selectedRouteId, setSelectedRouteId] = useState<string>(
    availableRoutes[0]?.id ?? "",
  );
  const [passengers, setPassengers] = useState<number>(2);
  const [vehicleOverride, setVehicleOverride] = useState<TransferVehicle | null>(null);
  const [roundTrip, setRoundTrip] = useState<boolean>(false);

  const selectedRoute = useMemo(
    () =>
      availableRoutes.find((r) => r.id === selectedRouteId) ??
      availableRoutes[0],
    [availableRoutes, selectedRouteId],
  );

  const recommendedVehicle = recommendedVehicleForPassengers(passengers);
  const selectedVehicle =
    vehicleOverride && VEHICLE_MAX_SEATS[vehicleOverride] >= passengers
      ? vehicleOverride
      : recommendedVehicle;

  const multiplier = roundTrip ? 2 : 1;
  const totalGel = selectedRoute
    ? selectedRoute.prices[selectedVehicle] * multiplier
    : 0;
  const perPersonGel = passengers > 0 ? Math.round(totalGel / passengers) : totalGel;

  const convertedTotal = convertCurrencyAmount(totalGel, "GEL", currency);
  const convertedPerPerson = convertCurrencyAmount(perPersonGel, "GEL", currency);

  const totalFormatted = `${convertedTotal.isApproximate ? "~" : ""}${formatCurrencyAmount(
    convertedTotal.amount,
    convertedTotal.currency,
  )}`;
  const perPersonFormatted = `${convertedPerPerson.isApproximate ? "~" : ""}${formatCurrencyAmount(
    convertedPerPerson.amount,
    convertedPerPerson.currency,
  )}`;

  const tripItemId = selectedRoute
    ? `${selectedRoute.id}:${selectedVehicle}:${roundTrip ? "rt" : "ow"}`
    : "transfer";
  const isSaved = hasItem("transfer", tripItemId);

  if (!selectedRoute) return null;

  const routeTitle = tTransfers(`routes.${selectedRoute.routeKey}`);
  const vehicleTitle = tTransfers(`vehicles.${selectedVehicle}`);
  const tripModeText = roundTrip ? t("roundTrip") : t("oneWay");

  const bookHref = pathname.startsWith("/transfers")
    ? `/transfers?topic=transfer&item=${selectedRoute.id}#transfer-booking`
    : `/transfers?topic=transfer&item=${selectedRoute.id}#transfer-booking`;

  const whatsappMessage = [
    routeTitle,
    `${t("vehicleLabel")}: ${vehicleTitle}`,
    `${t("passengersLabel")}: ${passengers}`,
    `${t("tripTypeLabel")}: ${tripModeText}`,
    `${t("totalLabel")}: ${totalGel} GEL`,
  ].join("\n");

  return (
    <section
      id="transfer-calculator"
      aria-label={t("title")}
      className={`rounded-[1.75rem] border border-[#0f4f4f]/15 bg-gradient-to-br from-white via-[#f7fbfa] to-[#0f4f4f]/[0.04] shadow-[0_12px_42px_rgba(15,79,79,0.08)] ${
        compact ? "mb-8 p-4 sm:p-6" : "mb-10 p-5 sm:p-8"
      }`}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-full border border-[#38ab8a]/30 bg-[#38ab8a]/10 px-3 py-1 text-[12px] font-semibold uppercase tracking-wide text-[#0f4f4f]">
            {t("badge")}
          </span>
          <h2 className="mt-2 font-afacad text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-1 max-w-2xl text-[15px] text-black/75 sm:text-[16px]">
            {t("subtitle")}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRoundTrip((prev) => !prev)}
          aria-pressed={roundTrip}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[14px] font-semibold transition-colors ${
            roundTrip
              ? "border-[#0f4f4f] bg-[#0f4f4f] text-white"
              : "border-black/15 bg-white text-black hover:border-[#0f4f4f]/40"
          }`}
        >
          <FaExchangeAlt className="size-3.5" aria-hidden />
          <span>{roundTrip ? t("roundTrip") : t("oneWay")}</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr] lg:items-start">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="calc-airport"
                className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-black/65"
              >
                <MdFlightLand className="size-4 text-[#0f4f4f]" aria-hidden />
                {t("airportLabel")}
              </label>
              <select
                id="calc-airport"
                value={airport}
                onChange={(e) => {
                  const nextAirport = e.target.value as TransferAirport;
                  setAirport(nextAirport);
                  const first = transferRoutesByAirport[nextAirport][0];
                  if (first) setSelectedRouteId(first.id);
                }}
                className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[15px] font-medium text-black outline-none focus:border-[#DC2626]"
              >
                {transferAirports.map((ap) => (
                  <option key={ap} value={ap}>
                    {tTransfers(`groups.${ap}`)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="calc-destination"
                className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-black/65"
              >
                <MdLocationOn className="size-4 text-[#DC2626]" aria-hidden />
                {t("destinationLabel")}
              </label>
              <select
                id="calc-destination"
                value={selectedRoute.id}
                onChange={(e) => setSelectedRouteId(e.target.value)}
                className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[15px] font-medium text-black outline-none focus:border-[#DC2626]"
              >
                {availableRoutes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {tTransfers(`destinations.${r.destination}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
            <div>
              <span className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-black/65">
                <FaUsers className="size-3.5 text-[#0f4f4f]" aria-hidden />
                {t("passengersLabel")}
              </span>
              <div className="flex h-[44px] items-center justify-between rounded-xl border border-black/15 bg-white px-2">
                <button
                  type="button"
                  onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                  aria-label="-"
                  className="flex size-8 items-center justify-center rounded-lg text-lg font-semibold text-black/75 hover:bg-black/5"
                >
                  −
                </button>
                <span className="text-[15px] font-semibold text-black tabular-nums">
                  {passengers} {t("passengersUnit")}
                </span>
                <button
                  type="button"
                  onClick={() => setPassengers((p) => Math.min(20, p + 1))}
                  aria-label="+"
                  className="flex size-8 items-center justify-center rounded-lg text-lg font-semibold text-black/75 hover:bg-black/5"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <span className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-black/65">
                <MdDirectionsCar className="size-4 text-[#0f4f4f]" aria-hidden />
                {t("vehicleLabel")}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {transferVehicles.map((vehicle) => {
                  const fits = VEHICLE_MAX_SEATS[vehicle] >= passengers;
                  const active = selectedVehicle === vehicle;
                  const isRecommended = recommendedVehicle === vehicle;
                  return (
                    <button
                      key={vehicle}
                      type="button"
                      disabled={!fits}
                      onClick={() => setVehicleOverride(vehicle)}
                      aria-pressed={active}
                      className={`relative rounded-xl border px-2.5 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                        active
                          ? "border-[#0f4f4f] bg-[#0f4f4f] text-white"
                          : "border-black/15 bg-white text-black hover:border-[#0f4f4f]/40"
                      }`}
                    >
                      <span className="block truncate text-[13px] font-semibold">
                        {tTransfers(`vehicles.${vehicle}`)}
                      </span>
                      <span
                        className={`block text-[11px] ${
                          active ? "text-white/80" : "text-black/60"
                        }`}
                      >
                        {tTransfers(`vehicleSeats.${vehicle}`)}
                      </span>
                      {isRecommended ? (
                        <span
                          className={`mt-1 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-[#38ab8a]/15 text-[#0f4f4f]"
                          }`}
                        >
                          {t("recommendedBadge")}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="text-[13px] text-black/60">{t("customRouteHint")}</p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-[0_8px_28px_rgba(15,79,79,0.08)]">
          <div className="flex items-start justify-between gap-3 border-b border-black/8 pb-4">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-black/55">
                {t("totalLabel")}
              </p>
              <p className="mt-1 font-afacad text-3xl font-bold text-[#0f4f4f] sm:text-4xl">
                {totalFormatted}
              </p>
              <p className="mt-0.5 text-[13px] font-medium text-black/65">
                {t("perPersonLabel", { price: perPersonFormatted })}
              </p>
            </div>
            <div className="rounded-xl bg-[#fafcfb] px-3 py-2 text-right">
              <p className="flex items-center justify-end gap-1 text-[11px] font-semibold uppercase tracking-wide text-black/55">
                <MdAccessTime className="size-3.5 text-[#0f4f4f]" aria-hidden />
                {t("driveTimeLabel")}
              </p>
              <p className="mt-0.5 text-[15px] font-semibold text-black">
                {ROUTE_DRIVE_TIMES[selectedRoute.id] ?? "—"}
              </p>
            </div>
          </div>

          <p className="mt-3 text-[13px] leading-relaxed text-black/65">
            {t("approxNote")}
          </p>

          <div className="mt-4 space-y-2.5">
            <Link
              href={bookHref}
              className="flex w-full items-center justify-center rounded-xl bg-[#DC2626] py-3 text-[15px] font-semibold text-white shadow-[0_4px_16px_rgba(220,38,38,0.28)] transition-colors hover:bg-[#B91C1C]"
            >
              {t("bookCta")}
            </Link>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={buildWhatsAppUrl(whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#DC2626]/35 bg-[#DC2626]/[0.06] px-3 py-2.5 text-[13px] font-semibold text-[#991B1B] transition-colors hover:bg-[#DC2626]/10"
              >
                <FaWhatsapp className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{t("whatsappCta")}</span>
              </a>

              <button
                type="button"
                onClick={() =>
                  addItem({
                    id: tripItemId,
                    type: "transfer",
                    title: `${routeTitle} (${vehicleTitle}${roundTrip ? ` · ${t("roundTrip")}` : ""})`,
                    href: "/transfers",
                    priceFrom: totalGel,
                    baseCurrency: "GEL",
                    meta: ROUTE_DRIVE_TIMES[selectedRoute.id],
                  })
                }
                aria-pressed={isSaved}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                  isSaved
                    ? "border-[#0f4f4f] bg-[#0f4f4f]/10 text-[#0f4f4f]"
                    : "border-black/15 bg-white text-black/80 hover:border-[#0f4f4f]/40"
                }`}
              >
                {isSaved ? (
                  <FaCheck className="size-3.5 shrink-0" aria-hidden />
                ) : (
                  <FaBookmark className="size-3.5 shrink-0" aria-hidden />
                )}
                <span className="truncate">
                  {isSaved ? t("addedToTripCta") : t("addToTripCta")}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
