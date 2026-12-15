"use client";

import { useCompareTours } from "@/components/CompareToursProvider";
import FormattedPrice from "@/components/FormattedPrice";
import { useTripBuilder } from "@/components/TripBuilderProvider";
import TripSaveButton from "@/components/TripSaveButton";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { FaTimes, FaTrash } from "react-icons/fa";

const emptySubscribe = () => () => {};

export default function CompareToursModal() {
  const t = useTranslations("CompareTours");
  const tTours = useTranslations("Tours");
  const { items, isModalOpen, setIsModalOpen, removeCompare } = useCompareTours();
  const { travelers } = useTripBuilder();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!isModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isModalOpen, setIsModalOpen]);

  if (!isClient || !isModalOpen || items.length === 0) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-6">
      <div
        className="fixed inset-0"
        onClick={() => setIsModalOpen(false)}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-tours-modal-title"
        className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/10 bg-[#fafcfb] px-5 py-4 sm:px-7">
          <div>
            <p
              id="compare-tours-modal-title"
              className="font-afacad text-2xl font-semibold text-black sm:text-3xl"
            >
              {t("modalTitle")}
            </p>
            <p className="mt-0.5 text-[14px] text-black/65">
              {t("modalSubtitle")} · {t("travelersNote", { count: travelers })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            aria-label={t("clear")}
            className="rounded-xl p-2 text-black/60 hover:bg-black/5 hover:text-black"
          >
            <FaTimes className="size-5" aria-hidden />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div
            className="grid min-w-[640px] gap-4"
            style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
          >
            {items.map((tour) => {
              const totalPrice = tour.priceFrom > 0 ? tour.priceFrom * travelers : 0;
              const priceLabel =
                tour.priceFrom > 0
                  ? `${tour.priceFrom} ${tour.baseCurrency === "EUR" ? "€" : "₾"}`
                  : tTours("priceOnRequest");

              return (
                <article
                  key={tour.id}
                  className="flex flex-col rounded-2xl border border-black/10 bg-[#fafcfb] p-4"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-black/5">
                    <Image
                      src={tour.image}
                      alt={tour.title}
                      fill
                      sizes="320px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeCompare(tour.id)}
                      aria-label={`${t("remove")} ${tour.title}`}
                      className="absolute right-2 top-2 rounded-full bg-white/90 p-2 text-black/75 shadow hover:text-[#DC2626]"
                    >
                      <FaTrash className="size-3.5" aria-hidden />
                    </button>
                  </div>

                  <p className="mt-3 font-afacad text-xl font-semibold leading-snug text-black">
                    {tour.title}
                  </p>
                  <p className="mt-0.5 text-[13px] text-black/65">{tour.routeLabel}</p>

                  <dl className="mt-4 divide-y divide-black/8 border-y border-black/8 text-[14px]">
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-black/60">{t("rows.price")}</dt>
                      <dd className="font-bold text-[#0f4f4f]">
                        <FormattedPrice
                          amount={tour.priceFrom}
                          baseCurrency={tour.baseCurrency}
                          nativeText={priceLabel}
                        />
                      </dd>
                    </div>
                    {totalPrice > 0 ? (
                      <div className="flex items-center justify-between py-2.5">
                        <dt className="text-black/60">
                          {t("travelersNote", { count: travelers })}
                        </dt>
                        <dd className="font-semibold text-black">
                          <FormattedPrice
                            amount={totalPrice}
                            baseCurrency={tour.baseCurrency}
                            nativeText={`${totalPrice} ${tour.baseCurrency === "EUR" ? "€" : "₾"}`}
                          />
                        </dd>
                      </div>
                    ) : null}
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-black/60">{t("rows.duration")}</dt>
                      <dd className="font-medium text-black">{tour.durationLabel}</dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-black/60">{t("rows.startCity")}</dt>
                      <dd className="text-right font-medium text-black">
                        {tour.destinations.length > 0
                          ? tour.destinations
                              .map((d) => tTours(`destinations.${d}.title`))
                              .join(", ")
                          : "—"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-black/60">{t("rows.minPeople")}</dt>
                      <dd className="font-medium text-black">
                        {tour.minPeople > 0 ? tour.minPeople : "1+"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-black/60">{t("rows.startTime")}</dt>
                      <dd className="font-medium text-black">{tour.startTime || "—"}</dd>
                    </div>
                  </dl>

                  {tour.outline.length > 0 ? (
                    <div className="mt-3">
                      <p className="text-[12px] font-semibold uppercase tracking-wide text-black/55">
                        {t("rows.highlights")}
                      </p>
                      <ul className="mt-1.5 space-y-1 text-[13px] text-black/80">
                        {tour.outline.slice(0, 3).map((point, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#DC2626]" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {tour.includes.length > 0 ? (
                    <div className="mt-3">
                      <p className="text-[12px] font-semibold uppercase tracking-wide text-black/55">
                        {t("rows.includes")}
                      </p>
                      <ul className="mt-1.5 space-y-1 text-[13px] text-black/75">
                        {tour.includes.slice(0, 3).map((inc, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="font-bold text-[#0f4f4f]">✓</span>
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <div className="mt-auto space-y-2 pt-4">
                    <Link
                      href={`/tours/${tour.id}/book?people=${travelers}`}
                      onClick={() => setIsModalOpen(false)}
                      className="block w-full rounded-xl bg-[#DC2626] py-2.5 text-center text-[14px] font-semibold text-white hover:bg-[#B91C1C]"
                    >
                      {t("bookNow")}
                    </Link>
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={tour.href}
                        onClick={() => setIsModalOpen(false)}
                        className="flex items-center justify-center rounded-xl border border-black/15 bg-white py-2 text-[13px] font-semibold text-black hover:border-[#0f4f4f]/40"
                      >
                        {t("viewTour")}
                      </Link>
                      <TripSaveButton
                        compact
                        item={{
                          id: tour.id,
                          type: "tour",
                          title: tour.title,
                          href: tour.href,
                          priceFrom: tour.priceFrom,
                          baseCurrency: tour.baseCurrency,
                          subtitle: tour.routeLabel,
                        }}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
