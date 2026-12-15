"use client";

import { useCurrency } from "@/components/CurrencyProvider";
import FormattedPrice from "@/components/FormattedPrice";
import { useTripBuilder } from "@/components/TripBuilderProvider";
import { Link } from "@/i18n/navigation";
import {
  convertCurrencyAmount,
  formatCurrencyAmount,
} from "@/lib/currency";
import { buildWhatsAppUrl } from "@/lib/whatsapp-booking";
import { useTranslations } from "next-intl";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  FaCheck,
  FaEnvelope,
  FaShareAlt,
  FaSuitcaseRolling,
  FaTimes,
  FaTrash,
  FaUsers,
  FaWhatsapp,
} from "react-icons/fa";

const emptySubscribe = () => () => {};

export default function TripBuilderDrawer() {
  const t = useTranslations("TripBuilder");
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { currency } = useCurrency();
  const {
    items,
    travelers,
    setTravelers,
    removeItem,
    clearItems,
    isOpen,
    setIsOpen,
    buildShareUrl,
    sharedItems,
    importSharedTrip,
    dismissSharedTrip,
  } = useTripBuilder();

  const [copied, setCopied] = useState(false);
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [quoteStatus, setQuoteStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, setIsOpen]);

  const targetDisplay = currency === "NATIVE" ? "GEL" : currency;
  const pricedItems = items.filter((item) => item.priceFrom > 0);
  const hasUnpricedItems = items.some((item) => item.priceFrom <= 0);

  const combinedTotal = pricedItems.reduce((sum, item) => {
    const multiplier = item.type === "transfer" ? 1 : travelers;
    const converted = convertCurrencyAmount(
      item.priceFrom * multiplier,
      item.baseCurrency,
      targetDisplay,
    );
    return sum + converted.amount;
  }, 0);

  const perPersonTotal =
    travelers > 0 ? Math.round(combinedTotal / travelers) : combinedTotal;

  const formattedTotal = `${currency === "NATIVE" ? "~" : ""}${formatCurrencyAmount(
    combinedTotal,
    targetDisplay,
  )}`;
  const formattedPerPerson = formatCurrencyAmount(perPersonTotal, targetDisplay);

  const whatsappSummary = [
    `${t("drawerTitle")} (${travelers} ${t("travelersLabel")}):`,
    ...items.map((item, idx) => `${idx + 1}. [${t(`itemTypes.${item.type}`)}] ${item.title}`),
    ...(pricedItems.length > 0
      ? [`${t("estimatedTotal")}: ${formattedTotal}`]
      : []),
  ].join("\n");

  async function handleCopyShareLink() {
    const url = buildShareUrl();
    if (!url || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failures.
    }
  }

  async function handleQuoteSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || items.length === 0) {
      setQuoteStatus("error");
      return;
    }

    setQuoteStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          inquiryType: "tour",
          itemId: "custom-trip-bundle",
          itemTitle: "Custom Trip Bundle",
          subject: `Custom Trip Bundle (${items.length} items, ${travelers} travelers)`,
          topicLine: items.map((i) => i.title).join(" + ").slice(0, 290),
          message: [
            `Group size: ${travelers} travelers`,
            pricedItems.length > 0
              ? `Estimated combined total shown on site: ${formattedTotal}`
              : "Estimated total: Price on request",
            "",
            "Selected itinerary items:",
            ...items.map(
              (item, idx) =>
                `${idx + 1}. [${item.type}] ${item.title} (${item.priceFrom > 0 ? `${item.priceFrom} ${item.baseCurrency}` : "Price on request"})`,
            ),
            ...(notes.trim() ? ["", "Client notes:", notes.trim()] : []),
          ].join("\n"),
        }),
      });

      if (!response.ok) {
        setQuoteStatus("error");
        return;
      }

      setQuoteStatus("success");
      setName("");
      setEmail("");
      setNotes("");
    } catch {
      setQuoteStatus("error");
    }
  }

  return (
    <>
      {isClient && sharedItems.length > 0 && !isOpen
        ? createPortal(
            <div className="fixed left-4 right-4 top-24 z-[65] mx-auto max-w-xl rounded-2xl border border-[#0f4f4f]/25 bg-white p-4 shadow-[0_14px_40px_rgba(15,79,79,0.18)] sm:left-auto sm:right-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-afacad text-lg font-semibold text-black">
                {t("sharedBannerTitle")}
              </p>
              <p className="text-[13px] text-black/70">
                {t("sharedBannerSubtitle", { count: sharedItems.length })}
              </p>
            </div>
            <button
              type="button"
              onClick={dismissSharedTrip}
              aria-label={t("dismissShared")}
              className="rounded-lg p-1.5 text-black/50 hover:bg-black/5 hover:text-black"
            >
              <FaTimes className="size-4" aria-hidden />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={importSharedTrip}
              className="rounded-xl bg-[#DC2626] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#B91C1C]"
            >
              {t("importShared")}
            </button>
            <button
              type="button"
              onClick={dismissSharedTrip}
              className="rounded-xl border border-black/15 px-3.5 py-2 text-[13px] font-medium text-black/70 hover:bg-black/5"
            >
              {t("dismissShared")}
            </button>
          </div>
        </div>,
            document.body,
          )
        : null}

      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-controls="trip-builder-drawer"
        className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-[#0f4f4f] px-4 py-3 text-[14px] font-semibold text-white shadow-[0_10px_28px_rgba(15,79,79,0.28)] transition-transform hover:scale-[1.03] hover:bg-[#0c3f3f]"
      >
        <FaSuitcaseRolling className="size-4 shrink-0" aria-hidden />
        <span>{t("floatingLabel")}</span>
        <span className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-[#DC2626] px-1.5 py-0.5 text-[12px] font-bold text-white tabular-nums">
          {items.length}
        </span>
      </button>

      {isClient && isOpen
        ? createPortal(
            <div className="fixed inset-0 z-[100] flex justify-end bg-black/50 backdrop-blur-xs">
              <div
                className="fixed inset-0"
                onClick={() => setIsOpen(false)}
                aria-hidden
              />
              <aside
                id="trip-builder-drawer"
                role="dialog"
                aria-modal="true"
                aria-labelledby="trip-builder-title"
                className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
              >
                <div className="flex items-start justify-between gap-3 border-b border-black/10 bg-[#fafcfb] px-5 py-4">
                  <div>
                    <p
                      id="trip-builder-title"
                      className="font-afacad text-2xl font-semibold text-black"
                    >
                      {t("drawerTitle")}
                    </p>
                    <p className="mt-0.5 text-[13px] leading-snug text-black/65">
                      {t("drawerSubtitle")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label={t("dismissShared")}
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-white text-black/75 transition-colors hover:border-[#DC2626]/40 hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                  >
                    <FaTimes className="size-5" aria-hidden />
                  </button>
                </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-black/15 bg-[#fafcfb] px-5 py-10 text-center">
                  <FaSuitcaseRolling
                    className="mx-auto size-10 text-[#0f4f4f]/50"
                    aria-hidden
                  />
                  <p className="mt-3 font-afacad text-xl font-semibold text-black">
                    {t("emptyTitle")}
                  </p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-black/65">
                    {t("emptySubtitle")}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-2xl border border-black/10 bg-[#fafcfb] px-4 py-3">
                    <span className="flex items-center gap-2 text-[14px] font-semibold text-black">
                      <FaUsers className="size-4 text-[#0f4f4f]" aria-hidden />
                      {t("travelersLabel")}
                    </span>
                    <div className="flex items-center gap-2 rounded-xl border border-black/15 bg-white px-2 py-0.5">
                      <button
                        type="button"
                        onClick={() => setTravelers(travelers - 1)}
                        aria-label="-"
                        className="flex size-7 items-center justify-center rounded-lg text-base font-bold text-black/75 hover:bg-black/5"
                      >
                        −
                      </button>
                      <span className="min-w-[2ch] text-center text-[15px] font-semibold tabular-nums">
                        {travelers}
                      </span>
                      <button
                        type="button"
                        onClick={() => setTravelers(travelers + 1)}
                        aria-label="+"
                        className="flex size-7 items-center justify-center rounded-lg text-base font-bold text-black/75 hover:bg-black/5"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <ul className="space-y-3">
                    {items.map((item) => (
                      <li
                        key={`${item.type}-${item.id}`}
                        className="rounded-2xl border border-black/10 bg-white p-3.5 shadow-[0_2px_12px_rgba(15,79,79,0.05)]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="inline-block rounded-full bg-[#38ab8a]/12 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#0f4f4f]">
                              {t(`itemTypes.${item.type}`)}
                            </span>
                            <Link
                              href={item.href}
                              onClick={() => setIsOpen(false)}
                              className="mt-1 block text-[15px] font-semibold leading-snug text-black hover:text-[#DC2626]"
                            >
                              {item.title}
                            </Link>
                            {item.meta ? (
                              <p className="mt-0.5 text-[12px] text-black/55">
                                {item.meta}
                              </p>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.type, item.id)}
                            aria-label={`${t("remove")} ${item.title}`}
                            className="rounded-lg p-1.5 text-black/45 transition-colors hover:bg-red-50 hover:text-[#DC2626]"
                          >
                            <FaTrash className="size-3.5" aria-hidden />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between border-t border-black/6 pt-2 text-[14px] font-semibold text-black">
                          <span>
                            {item.priceFrom > 0 ? (
                              <FormattedPrice
                                amount={item.priceFrom}
                                baseCurrency={item.baseCurrency}
                                nativeText={`${item.priceFrom} ${item.baseCurrency === "EUR" ? "€" : "₾"}`}
                              />
                            ) : (
                              "—"
                            )}
                          </span>
                          {item.type !== "transfer" && item.priceFrom > 0 ? (
                            <span className="text-[12px] font-normal text-black/60">
                              × {travelers}
                            </span>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>

                  {showQuoteForm ? (
                    <form
                      onSubmit={handleQuoteSubmit}
                      className="space-y-3 rounded-2xl border border-[#0f4f4f]/20 bg-[#f7fbfa] p-4"
                    >
                      <p className="font-afacad text-lg font-semibold text-black">
                        {t("quoteFormTitle")}
                      </p>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t("namePlaceholder")}
                        className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[14px] text-black outline-none focus:border-[#DC2626]"
                      />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t("emailPlaceholder")}
                        className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[14px] text-black outline-none focus:border-[#DC2626]"
                      />
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={t("notesPlaceholder")}
                        className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[14px] text-black outline-none focus:border-[#DC2626]"
                      />
                      {quoteStatus === "success" ? (
                        <p className="rounded-xl bg-[#0f4f4f]/10 px-3 py-2 text-[13px] font-medium text-[#0f4f4f]">
                          {t("quoteSuccess")}
                        </p>
                      ) : null}
                      {quoteStatus === "error" ? (
                        <p className="rounded-xl bg-red-50 px-3 py-2 text-[13px] font-medium text-red-700">
                          {t("quoteError")}
                        </p>
                      ) : null}
                      <button
                        type="submit"
                        disabled={quoteStatus === "sending"}
                        className="w-full rounded-xl bg-[#0f4f4f] py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#0c3f3f] disabled:opacity-60"
                      >
                        {quoteStatus === "sending" ? t("sending") : t("sendQuote")}
                      </button>
                    </form>
                  ) : null}
                </div>
              )}
            </div>

            {items.length > 0 ? (
              <div className="space-y-3 border-t border-black/10 bg-[#fafcfb] px-5 py-4">
                {pricedItems.length > 0 ? (
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-wide text-black/55">
                        {t("estimatedTotal")}
                      </p>
                      <p className="font-afacad text-2xl font-bold text-[#0f4f4f]">
                        {formattedTotal}
                      </p>
                    </div>
                    <p className="text-[13px] font-medium text-black/70">
                      {t("perPerson", { price: formattedPerPerson })}
                    </p>
                  </div>
                ) : null}

                {hasUnpricedItems ? (
                  <p className="text-[12px] leading-snug text-black/60">
                    {t("priceOnRequestNote")}
                  </p>
                ) : null}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-black/15 bg-white px-3 py-2.5 text-[13px] font-semibold text-black transition-colors hover:border-[#0f4f4f]/40"
                  >
                    {copied ? (
                      <FaCheck className="size-3.5 text-[#0f4f4f]" aria-hidden />
                    ) : (
                      <FaShareAlt className="size-3.5 text-[#0f4f4f]" aria-hidden />
                    )}
                    <span className="truncate">
                      {copied ? t("linkCopied") : t("shareLink")}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={clearItems}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-black/15 bg-white px-3 py-2.5 text-[13px] font-semibold text-black/75 transition-colors hover:border-red-300 hover:text-[#DC2626]"
                  >
                    <FaTrash className="size-3" aria-hidden />
                    <span>{t("clearAll")}</span>
                  </button>
                </div>

                <a
                  href={buildWhatsAppUrl(whatsappSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] py-3 text-[15px] font-semibold text-white shadow-[0_4px_16px_rgba(220,38,38,0.28)] transition-colors hover:bg-[#B91C1C]"
                >
                  <FaWhatsapp className="size-5 shrink-0" aria-hidden />
                  <span>{t("whatsappCta")}</span>
                </a>

                <button
                  type="button"
                  onClick={() => setShowQuoteForm((prev) => !prev)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#0f4f4f]/30 bg-white py-2.5 text-[14px] font-semibold text-[#0f4f4f] transition-colors hover:bg-[#0f4f4f]/5"
                >
                  <FaEnvelope className="size-4 shrink-0" aria-hidden />
                  <span>{t("quoteCta")}</span>
                </button>
              </div>
            ) : null}
          </aside>
        </div>,
            document.body,
          )
        : null}
    </>
  );
}
