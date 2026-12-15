"use client";

import { usePathname } from "@/i18n/navigation";
import { business } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp-booking";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import {
  FaCheck,
  FaComments,
  FaEnvelope,
  FaPaperPlane,
  FaPhone,
  FaTelegramPlane,
  FaTimes,
  FaWeixin,
  FaWhatsapp,
} from "react-icons/fa";

const TELEGRAM_URL = process.env.NEXT_PUBLIC_TELEGRAM_URL?.trim() || "";
const WECHAT_ID = process.env.NEXT_PUBLIC_WECHAT_ID?.trim() || "";

function detectContextKey(pathname: string): {
  key:
    | "home"
    | "tours"
    | "tourDetail"
    | "excursions"
    | "excursionDetail"
    | "transfers"
    | "winter"
    | "places"
    | "default";
  slugLabel: string;
} {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/") return { key: "home", slugLabel: "Georgia" };
  if (clean === "/transfers") return { key: "transfers", slugLabel: "Transfers" };
  if (clean === "/winter") return { key: "winter", slugLabel: "Goderdzi Winter" };
  if (clean.startsWith("/places")) {
    const parts = clean.split("/").filter(Boolean);
    const label = parts[parts.length - 1] ?? "Places";
    return { key: "places", slugLabel: label.replaceAll("-", " ") };
  }
  if (clean === "/tours" || clean === "/tours/batumi" || clean === "/tours/tbilisi" || clean === "/tours/kutaisi") {
    return { key: "tours", slugLabel: clean.split("/").pop() ?? "Tours" };
  }
  if (clean.startsWith("/tours/")) {
    const slug = clean.split("/")[2] ?? "Tour";
    return { key: "tourDetail", slugLabel: slug.replaceAll("-", " ") };
  }
  if (clean === "/excursions") {
    return { key: "excursions", slugLabel: "Excursions" };
  }
  if (clean.startsWith("/excursions/")) {
    const slug = clean.split("/")[2] ?? "Excursion";
    return { key: "excursionDetail", slugLabel: slug.replaceAll("-", " ") };
  }
  return { key: "default", slugLabel: clean };
}

export default function QuickChatWidget() {
  const t = useTranslations("QuickChat");
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [wechatCopied, setWechatCopied] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [formState, setFormState] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");

  const contextInfo = useMemo(() => detectContextKey(pathname), [pathname]);
  const contextualMessage = useMemo(
    () =>
      t(`contextMessages.${contextInfo.key}`, {
        page: contextInfo.slugLabel,
      }),
    [t, contextInfo],
  );

  async function handleCopyWechat() {
    if (!WECHAT_ID || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(WECHAT_ID);
      setWechatCopied(true);
      window.setTimeout(() => setWechatCopied(false), 2500);
    } catch {
      // Ignore clipboard permission errors.
    }
  }

  async function handleQuickSend(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFormState("error");
      return;
    }

    setFormState("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          inquiryType: pathname.startsWith("/excursions")
            ? "excursion"
            : pathname.startsWith("/transfers")
              ? "transfer"
              : "tour",
          itemId: "quick-chat",
          itemTitle: `Quick Chat (${pathname || "/"})`,
          subject: `Quick Chat Inquiry from ${pathname || "/"}`,
          topicLine: `Quick Chat (${contextInfo.slugLabel})`,
          message: message.trim(),
        }),
      });

      if (!response.ok) {
        setFormState("error");
        return;
      }

      setFormState("success");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setFormState("error");
    }
  }

  return (
    <div className="relative flex flex-col items-end">
      {isOpen ? (
        <div
          id="quick-chat-panel"
          role="dialog"
          aria-label={t("title")}
          className="mb-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-[1.5rem] border border-black/10 bg-white shadow-[0_20px_56px_rgba(15,79,79,0.22)]"
        >
          <div className="flex items-start justify-between gap-3 bg-gradient-to-br from-[#0f4f4f] to-[#1a6363] px-5 py-4 text-white">
            <div>
              <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
                {t("responseBadge")}
              </span>
              <p className="mt-1.5 font-afacad text-xl font-semibold">
                {t("title")}
              </p>
              <p className="mt-0.5 text-[13px] leading-snug text-white/85">
                {t("subtitle")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={t("closeLabel")}
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
            >
              <FaTimes className="size-4" aria-hidden />
            </button>
          </div>

          <div className="space-y-2.5 p-4">
            <p className="rounded-xl border border-black/8 bg-[#fafcfb] px-3 py-2 text-[12px] italic text-black/75">
              &ldquo;{contextualMessage}&rdquo;
            </p>

            <a
              href={buildWhatsAppUrl(contextualMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16a34a] py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#15803d]"
            >
              <FaWhatsapp className="size-4 shrink-0" aria-hidden />
              <span>{t("whatsappAction")}</span>
            </a>

            {TELEGRAM_URL ? (
              <a
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0088cc] py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#0077b3]"
              >
                <FaTelegramPlane className="size-4 shrink-0" aria-hidden />
                <span>{t("telegramAction")}</span>
              </a>
            ) : null}

            {WECHAT_ID ? (
              <button
                type="button"
                onClick={handleCopyWechat}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#07c160]/40 bg-[#07c160]/10 py-2.5 text-[14px] font-semibold text-[#067d3f]"
              >
                {wechatCopied ? (
                  <FaCheck className="size-4 shrink-0" aria-hidden />
                ) : (
                  <FaWeixin className="size-4 shrink-0" aria-hidden />
                )}
                <span>
                  {wechatCopied ? t("wechatCopied") : `${t("wechatAction")}: ${WECHAT_ID}`}
                </span>
              </button>
            ) : null}

            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${business.phone}`}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-black/15 bg-white px-3 py-2 text-[13px] font-semibold text-black hover:border-[#0f4f4f]/40"
              >
                <FaPhone className="size-3.5 text-[#0f4f4f]" aria-hidden />
                <span className="truncate">{t("callAction")}</span>
              </a>
              <a
                href={`mailto:${business.email}`}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-black/15 bg-white px-3 py-2 text-[13px] font-semibold text-black hover:border-[#0f4f4f]/40"
              >
                <FaEnvelope className="size-3.5 text-[#0f4f4f]" aria-hidden />
                <span className="truncate">{t("emailAction")}</span>
              </a>
            </div>

            <div className="border-t border-black/8 pt-2">
              <button
                type="button"
                onClick={() => setShowForm((prev) => !prev)}
                className="w-full py-1 text-center text-[13px] font-semibold text-[#DC2626] hover:underline"
              >
                {t("quickFormToggle")}
              </button>

              {showForm ? (
                <form onSubmit={handleQuickSend} className="mt-2.5 space-y-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("quickFormName")}
                    className="w-full rounded-xl border border-black/15 px-3 py-2 text-[13px] text-black outline-none focus:border-[#DC2626]"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("quickFormEmail")}
                    className="w-full rounded-xl border border-black/15 px-3 py-2 text-[13px] text-black outline-none focus:border-[#DC2626]"
                  />
                  <textarea
                    rows={2}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t("quickFormMessage")}
                    className="w-full rounded-xl border border-black/15 px-3 py-2 text-[13px] text-black outline-none focus:border-[#DC2626]"
                  />
                  {formState === "success" ? (
                    <p className="rounded-lg bg-[#0f4f4f]/10 px-2.5 py-1.5 text-[12px] font-medium text-[#0f4f4f]">
                      {t("quickFormSuccess")}
                    </p>
                  ) : null}
                  {formState === "error" ? (
                    <p className="rounded-lg bg-red-50 px-2.5 py-1.5 text-[12px] font-medium text-red-700">
                      {t("quickFormError")}
                    </p>
                  ) : null}
                  <button
                    type="submit"
                    disabled={formState === "sending"}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#DC2626] py-2 text-[13px] font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60"
                  >
                    <FaPaperPlane className="size-3" aria-hidden />
                    <span>{t("quickFormSend")}</span>
                  </button>
                </form>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="quick-chat-panel"
        aria-label={isOpen ? t("closeLabel") : t("buttonLabel")}
        className="inline-flex items-center gap-2 rounded-full border border-[#991B1B] bg-[#DC2626] px-4 py-3 text-[14px] font-semibold text-white shadow-[0_10px_28px_rgba(220,38,38,0.34)] transition-transform hover:scale-[1.03] hover:bg-[#B91C1C]"
      >
        {isOpen ? (
          <FaTimes className="size-4 shrink-0" aria-hidden />
        ) : (
          <FaComments className="size-4 shrink-0" aria-hidden />
        )}
        <span>{isOpen ? t("closeLabel") : t("buttonLabel")}</span>
      </button>
    </div>
  );
}
