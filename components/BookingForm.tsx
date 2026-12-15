"use client";

import AvailabilityCalendar from "@/components/AvailabilityCalendar";
import { useCurrency } from "@/components/CurrencyProvider";
import type { TourBookingOption } from "@/data/tour-content";
import type { AppLocale } from "@/i18n/routing";
import {
  convertCurrencyAmount,
  formatCurrencyAmount,
  type BaseCurrency,
} from "@/lib/currency";
import { GEORGIA_IANA_TIME_ZONE } from "@/lib/georgia-time";
import { buildWhatsAppUrl } from "@/lib/whatsapp-booking";
import { useLocale, useTranslations } from "next-intl";
import {
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { FaWhatsapp } from "react-icons/fa";

const emptySubscribe = () => () => {};
function getUrlPeopleSnapshot(): string {
  const param = new URLSearchParams(window.location.search).get("people");
  if (!param) return "";
  const n = Number.parseInt(param, 10);
  return Number.isInteger(n) && n >= 1 && n <= 500 ? String(n) : "";
}
function getServerUrlPeopleSnapshot(): string {
  return "";
}

const inputClass =
  "w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-[15px] text-black outline-none transition-[box-shadow,border-color] placeholder:text-black/40 focus:border-[#DC2626] focus:shadow-[0_0_0_3px_rgba(220,38,38,0.12)]";

const optionCardClass =
  "flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 transition-colors";

type SubmitState = "idle" | "submitting" | "success" | "error";

type BookingFormProps = {
  bookingType: "tour" | "excursion";
  itemId: string;
  itemTitle: string;
  bookingOptions?: TourBookingOption[];
  priceFrom?: number;
  baseCurrency?: BaseCurrency;
  onBack?: () => void;
  onSuccess?: () => void;
};

function buildOptionsMessage(
  bookingOptions: TourBookingOption[],
  selectedRouteId: string,
  selectedAddonIds: string[],
  labels: {
    routeHeading: string;
    addonsHeading: string;
  },
): string {
  const selectedRoute = bookingOptions.find(
    (option) => option.id === selectedRouteId,
  );
  const selectedAddons = bookingOptions.filter(
    (option) =>
      option.kind === "addon" && selectedAddonIds.includes(option.id),
  );

  const lines = [`${labels.routeHeading}: ${selectedRoute?.label ?? ""}`];

  if (selectedAddons.length > 0) {
    lines.push(
      `${labels.addonsHeading}: ${selectedAddons.map((option) => option.label).join(", ")}`,
    );
  }

  return lines.join("\n");
}

export default function BookingForm({
  bookingType,
  itemId,
  itemTitle,
  bookingOptions,
  priceFrom = 0,
  baseCurrency = "GEL",
  onBack,
  onSuccess,
}: BookingFormProps) {
  const t = useTranslations("Booking");
  const tCalendar = useTranslations("Calendar");
  const locale = useLocale() as AppLocale;
  const { currency } = useCurrency();
  const urlPeopleCount = useSyncExternalStore(
    emptySubscribe,
    getUrlPeopleSnapshot,
    getServerUrlPeopleSnapshot,
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [peopleOverride, setPeopleOverride] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [createdBookingId, setCreatedBookingId] = useState("");

  const peopleCount = peopleOverride ?? urlPeopleCount;

  const todayDate = useMemo(
    () =>
      new Intl.DateTimeFormat("en-CA", {
        timeZone: GEORGIA_IANA_TIME_ZONE,
      }).format(new Date()),
    [],
  );

  const routeOptions = useMemo(
    () => bookingOptions?.filter((option) => option.kind === "route") ?? [],
    [bookingOptions],
  );
  const addonOptions = useMemo(
    () => bookingOptions?.filter((option) => option.kind === "addon") ?? [],
    [bookingOptions],
  );
  const hasBookingOptions = routeOptions.length > 0;

  const isSubmitting = submitState === "submitting";

  function toggleAddon(optionId: string) {
    setSelectedAddonIds((current) =>
      current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId],
    );
    setSubmitState("idle");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedMessage = message.trim();
    const parsedPeople = peopleCount.trim()
      ? Number.parseInt(peopleCount, 10)
      : undefined;

    if (
      !trimmedName ||
      !trimmedEmail ||
      !trimmedPhone ||
      (hasBookingOptions && !selectedRouteId) ||
      (parsedPeople !== undefined &&
        (!Number.isInteger(parsedPeople) || parsedPeople < 1))
    ) {
      if (hasBookingOptions && !selectedRouteId) {
        setSubmitState("error");
      }
      return;
    }

    setSubmitState("submitting");

    const optionsPrefix =
      hasBookingOptions && bookingOptions
        ? buildOptionsMessage(
            bookingOptions,
            selectedRouteId,
            selectedAddonIds,
            {
              routeHeading: t("selectedRouteLabel"),
              addonsHeading: t("selectedAddonsLabel"),
            },
          )
        : "";
    const fullMessage = optionsPrefix
      ? trimmedMessage
        ? `${optionsPrefix}\n\n${trimmedMessage}`
        : optionsPrefix
      : trimmedMessage;

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingType,
          itemId,
          itemTitle,
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          preferredDate: preferredDate || undefined,
          peopleCount: parsedPeople,
          message: fullMessage,
          locale,
        }),
      });

      if (!response.ok) {
        setSubmitState("error");
        return;
      }

      const data = (await response.json().catch(() => ({}))) as { id?: string };
      setCreatedBookingId(typeof data.id === "string" ? data.id : "");
      setSubmitState("success");
      onSuccess?.();
    } catch {
      setSubmitState("error");
    }
  }

  if (submitState === "success") {
    const whatsappHref = buildWhatsAppUrl(
      t("whatsappFollowUpMessage", {
        program: itemTitle,
        bookingId: createdBookingId || "-",
      }),
    );

    return (
      <div className="space-y-4 py-4">
        <div className="rounded-2xl border border-[#991B1B] bg-[#DC2626] px-5 py-6 text-center">
          <p className="font-afacad text-xl font-semibold text-white">
            {t("successTitle")}
          </p>
          {createdBookingId ? (
            <p className="mt-2 inline-block rounded-full bg-white/20 px-4 py-1 font-mono text-[14px] font-semibold text-white md:text-[15px]">
              {t("bookingReferenceLabel")}: № {createdBookingId}
            </p>
          ) : null}
          <p className="mt-2.5 text-[16px] leading-relaxed text-white/95 md:text-[18px]">
            {t("successMessage")}
          </p>
        </div>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DC2626]/40 bg-[#DC2626]/10 py-3 text-[16px] font-medium text-[#DC2626] transition-colors hover:bg-[#DC2626]/15 md:text-[18px]"
        >
          <FaWhatsapp className="size-5 shrink-0" aria-hidden />
          {t("whatsappFollowUp")}
        </a>

        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="w-full rounded-xl border border-black/15 py-3 text-[16px] font-medium text-black transition-colors hover:bg-black/[0.03] md:text-[18px]"
          >
            {t("backToDetails")}
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-2xl border border-[#DC2626]/20 bg-[#DC2626]/[0.06] px-4 py-3">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-[#DC2626] md:text-[14px]">
          {bookingType === "tour" ? t("selectedTour") : t("selectedExcursion")}
        </p>
        <p className="mt-1 text-[16px] font-semibold text-black md:text-[18px]">
          {itemTitle}
        </p>
      </div>

      {hasBookingOptions ? (
        <div className="space-y-5">
          <fieldset className="space-y-3">
            <legend className="mb-1 block text-[16px] font-medium md:text-[18px]">
              {t("routeSelectionLabel")}
            </legend>
            {routeOptions.map((option) => {
              const isSelected = selectedRouteId === option.id;

              return (
                <label
                  key={option.id}
                  className={`${optionCardClass} ${
                    isSelected
                      ? "border-[#DC2626] bg-[#DC2626]/[0.06]"
                      : "border-black/10 bg-[#fafcfb] hover:border-[#DC2626]/35"
                  }`}
                >
                  <input
                    type="radio"
                    name="booking-route"
                    value={option.id}
                    checked={isSelected}
                    disabled={isSubmitting}
                    onChange={() => {
                      setSelectedRouteId(option.id);
                      setSubmitState("idle");
                    }}
                    className="mt-1 size-4 shrink-0 accent-[#DC2626]"
                  />
                  <span className="min-w-0">
                    <span className="block text-[16px] font-semibold text-black md:text-[17px]">
                      {option.label}
                    </span>
                    {option.description ? (
                      <span className="mt-1 block whitespace-pre-line text-[15px] leading-relaxed text-black/75 md:text-[16px]">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                </label>
              );
            })}
          </fieldset>

          {addonOptions.length > 0 ? (
            <fieldset className="space-y-3">
              <legend className="mb-1 block text-[16px] font-medium md:text-[18px]">
                {t("addonsLabel")}
              </legend>
              {addonOptions.map((option) => {
                const isSelected = selectedAddonIds.includes(option.id);

                return (
                  <label
                    key={option.id}
                    className={`${optionCardClass} ${
                      isSelected
                        ? "border-[#DC2626] bg-[#DC2626]/[0.06]"
                        : "border-black/10 bg-[#fafcfb] hover:border-[#DC2626]/35"
                    }`}
                  >
                    <input
                      type="checkbox"
                      name="booking-addon"
                      value={option.id}
                      checked={isSelected}
                      disabled={isSubmitting}
                      onChange={() => toggleAddon(option.id)}
                      className="mt-1 size-4 shrink-0 accent-[#DC2626]"
                    />
                    <span className="min-w-0">
                      <span className="block text-[16px] font-semibold text-black md:text-[17px]">
                        {option.label}
                      </span>
                      {option.description ? (
                        <span className="mt-1 block whitespace-pre-line text-[15px] leading-relaxed text-black/75 md:text-[16px]">
                          {option.description}
                        </span>
                      ) : null}
                    </span>
                  </label>
                );
              })}
            </fieldset>
          ) : null}

          {submitState === "error" && !selectedRouteId ? (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[16px] text-red-800 md:text-[18px]"
            >
              {t("routeSelectionRequired")}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="booking-name"
            className="mb-1.5 block text-[16px] font-medium md:text-[18px]"
          >
            {t("nameLabel")}
          </label>
          <input
            id="booking-name"
            type="text"
            required
            autoComplete="name"
            disabled={isSubmitting}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSubmitState("idle");
            }}
            placeholder={t("namePlaceholder")}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="booking-email"
            className="mb-1.5 block text-[16px] font-medium md:text-[18px]"
          >
            {t("emailLabel")}
          </label>
          <input
            id="booking-email"
            type="email"
            required
            autoComplete="email"
            disabled={isSubmitting}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setSubmitState("idle");
            }}
            placeholder={t("emailPlaceholder")}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="booking-phone"
            className="mb-1.5 block text-[16px] font-medium md:text-[18px]"
          >
            {t("phoneLabel")}
          </label>
          <input
            id="booking-phone"
            type="tel"
            required
            autoComplete="tel"
            disabled={isSubmitting}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setSubmitState("idle");
            }}
            placeholder={t("phonePlaceholder")}
            className={inputClass}
          />
        </div>

        <div>
          <label
            className="mb-1.5 block text-[16px] font-medium md:text-[18px]"
          >
            {t("dateLabel")}
          </label>
          <AvailabilityCalendar
            value={preferredDate}
            minDate={todayDate}
            disabled={isSubmitting}
            onChange={(nextDate) => {
              setPreferredDate(nextDate);
              setSubmitState("idle");
            }}
          />
        </div>

        <div>
          <label
            htmlFor="booking-people"
            className="mb-1.5 block text-[16px] font-medium md:text-[18px]"
          >
            {t("peopleLabel")}
          </label>
          <input
            id="booking-people"
            type="number"
            min={1}
            max={500}
            disabled={isSubmitting}
            value={peopleCount}
            onChange={(e) => {
              setPeopleOverride(e.target.value);
              setSubmitState("idle");
            }}
            placeholder={t("peoplePlaceholder")}
            className={inputClass}
          />
          {priceFrom > 0 && Number.parseInt(peopleCount, 10) > 0 ? (() => {
            const count = Number.parseInt(peopleCount, 10);
            const totalConverted = convertCurrencyAmount(
              priceFrom * count,
              baseCurrency,
              currency,
            );
            return (
              <p className="mt-1.5 text-[13px] font-semibold text-[#0f4f4f]">
                {tCalendar("totalForGroup", { count })}:{" "}
                {totalConverted.isApproximate ? "~" : ""}
                {formatCurrencyAmount(
                  totalConverted.amount,
                  totalConverted.currency,
                )}
              </p>
            );
          })() : null}
        </div>
      </div>

      <div>
        <label
          htmlFor="booking-message"
          className="mb-1.5 block text-[16px] font-medium md:text-[18px]"
        >
          {t("messageLabel")}
          <span className="font-normal text-black/55">
            {t("messageOptionalHint")}
          </span>
        </label>
        <textarea
          id="booking-message"
          rows={4}
          disabled={isSubmitting}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            setSubmitState("idle");
          }}
          placeholder={t("messagePlaceholder")}
          className={`${inputClass} min-h-[110px] resize-y`}
        />
      </div>

      {submitState === "error" && (selectedRouteId || !hasBookingOptions) ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[16px] text-red-800 md:text-[18px]"
        >
          {t("submitError")}
        </p>
      ) : null}

      <div
        className={`flex flex-col-reverse gap-3 pt-1 ${onBack ? "sm:flex-row" : ""}`}
      >
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
            className="flex-1 rounded-xl border border-black/15 py-3 text-[16px] font-medium text-black transition-colors hover:bg-black/[0.03] disabled:opacity-60 md:text-[18px]"
          >
            {t("backToDetails")}
          </button>
        ) : null}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`rounded-xl bg-[#DC2626] py-3 text-[16px] font-medium text-white transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60 md:text-[18px] ${onBack ? "flex-1" : "w-full"}`}
        >
          {isSubmitting ? t("submittingButton") : t("submitButton")}
        </button>
      </div>
    </form>
  );
}
