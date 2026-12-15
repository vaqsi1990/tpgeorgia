"use client";

import { useTripBuilder } from "@/components/TripBuilderProvider";
import { buildWhatsAppUrl } from "@/lib/whatsapp-booking";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { FaCalendarAlt, FaCheckCircle, FaRoute, FaUsers, FaWhatsapp } from "react-icons/fa";
import { MdFlightLand } from "react-icons/md";

type ArrivalOption = "batumi" | "kutaisi" | "tbilisi" | "unsure";
type DaysOption = "1-3" | "4-6" | "7+";

const arrivalOptions: readonly ArrivalOption[] = [
  "batumi",
  "kutaisi",
  "tbilisi",
  "unsure",
];
const daysOptions: readonly DaysOption[] = ["1-3", "4-6", "7+"];

export default function CustomItineraryBanner({
  className = "",
}: {
  className?: string;
}) {
  const t = useTranslations("LeadCapture");
  const { travelers, setTravelers } = useTripBuilder();

  const [arrival, setArrival] = useState<ArrivalOption>("batumi");
  const [days, setDays] = useState<DaysOption>("4-6");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNote, setPhoneNote] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");

  const specsSummary = [
    `${t("arrivalLabel")}: ${t(`arrivalOptions.${arrival}`)}`,
    `${t("daysLabel")}: ${t(`daysOptions.${days}`)}`,
    `${t("travelersLabel")}: ${travelers}`,
  ].join(" · ");

  const whatsappUrl = buildWhatsAppUrl(
    [t("title"), specsSummary, name.trim() ? `${name.trim()}` : ""].filter(Boolean).join("\n"),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !email.trim()) {
      setStatus("error");
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          inquiryType: "tour",
          itemId: "free-custom-itinerary",
          itemTitle: "Free Custom Georgia Itinerary",
          subject: `Custom Georgia Plan Request (${t(`arrivalOptions.${arrival}`)}, ${t(`daysOptions.${days}`)})`,
          topicLine: specsSummary,
          message: [
            specsSummary,
            phoneNote.trim() ? `WhatsApp/Phone: ${phoneNote.trim()}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        }),
      });

      if (!response.ok) {
        setStatus("error");
        return;
      }

      setStatus("success");
      setName("");
      setEmail("");
      setPhoneNote("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      id="custom-itinerary"
      aria-label={t("title")}
      className={`mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 ${className}`}
    >
      <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0f4f4f] via-[#135c5c] to-[#1d7a6c] p-6 text-white shadow-[0_20px_54px_rgba(15,79,79,0.2)] sm:p-9 lg:p-11">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-[12px] font-semibold uppercase tracking-wide text-white">
              <FaRoute className="size-3.5" aria-hidden />
              {t("badge")}
            </span>

            <h2 className="mt-3 font-afacad text-3xl font-semibold leading-tight text-white sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-white/85 sm:text-[17px]">
              {t("subtitle")}
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-white/80">
                  <MdFlightLand className="size-4" aria-hidden />
                  {t("arrivalLabel")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {arrivalOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setArrival(opt)}
                      aria-pressed={arrival === opt}
                      className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                        arrival === opt
                          ? "border-white bg-white text-[#0f4f4f]"
                          : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      {t(`arrivalOptions.${opt}`)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-6">
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-white/80">
                    <FaCalendarAlt className="size-3.5" aria-hidden />
                    {t("daysLabel")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {daysOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setDays(opt)}
                        aria-pressed={days === opt}
                        className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                          days === opt
                            ? "border-white bg-white text-[#0f4f4f]"
                            : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                        }`}
                      >
                        {t(`daysOptions.${opt}`)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-white/80">
                    <FaUsers className="size-3.5" aria-hidden />
                    {t("travelersLabel")}
                  </p>
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-2 py-0.5">
                    <button
                      type="button"
                      onClick={() => setTravelers(travelers - 1)}
                      aria-label="-"
                      className="flex size-7 items-center justify-center rounded-full text-base font-bold text-white hover:bg-white/15"
                    >
                      −
                    </button>
                    <span className="min-w-[2ch] text-center text-[14px] font-bold tabular-nums">
                      {travelers}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTravelers(travelers + 1)}
                      aria-label="+"
                      className="flex size-7 items-center justify-center rounded-full text-base font-bold text-white hover:bg-white/15"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-5 text-black shadow-xl sm:p-6">
            {status === "success" ? (
              <div className="py-6 text-center">
                <FaCheckCircle
                  className="mx-auto size-11 text-[#0f4f4f]"
                  aria-hidden
                />
                <p className="mt-3 font-afacad text-2xl font-semibold text-black">
                  {t("successTitle")}
                </p>
                <p className="mt-1.5 text-[15px] text-black/75">
                  {t("successBody")}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="rounded-xl border border-[#0f4f4f]/15 bg-[#0f4f4f]/[0.04] px-3.5 py-2 text-[13px] font-semibold text-[#0f4f4f]">
                  {specsSummary}
                </div>

                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setStatus("idle");
                  }}
                  placeholder={t("namePlaceholder")}
                  className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-[15px] text-black outline-none focus:border-[#DC2626]"
                />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setStatus("idle");
                  }}
                  placeholder={t("emailPlaceholder")}
                  className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-[15px] text-black outline-none focus:border-[#DC2626]"
                />

                <input
                  type="text"
                  value={phoneNote}
                  onChange={(e) => setPhoneNote(e.target.value)}
                  placeholder={t("contactPlaceholder")}
                  className="w-full rounded-xl border border-black/15 px-3.5 py-2.5 text-[15px] text-black outline-none focus:border-[#DC2626]"
                />

                {status === "error" ? (
                  <p className="rounded-xl bg-red-50 px-3 py-2 text-[13px] font-medium text-red-700">
                    {t("error")}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full rounded-xl bg-[#DC2626] py-3 text-[16px] font-semibold text-white shadow-[0_4px_16px_rgba(220,38,38,0.28)] transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
                >
                  {status === "submitting" ? t("submitting") : t("submitCta")}
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#0f4f4f]/30 bg-white py-2.5 text-[14px] font-semibold text-[#0f4f4f] transition-colors hover:bg-[#0f4f4f]/5"
                >
                  <FaWhatsapp className="size-4 shrink-0" aria-hidden />
                  <span>{t("whatsappCta")}</span>
                </a>

                <p className="text-center text-[12px] text-black/55">
                  {t("privacyNote")}
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
