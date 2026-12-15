"use client";

import { useCompareTours } from "@/components/CompareToursProvider";
import { useTranslations } from "next-intl";
import { FaTimes } from "react-icons/fa";
import { MdCompareArrows } from "react-icons/md";

export default function CompareToursBar() {
  const t = useTranslations("CompareTours");
  const { items, removeCompare, clearCompare, setIsModalOpen } = useCompareTours();

  if (items.length === 0) return null;

  return (
    <div
      role="region"
      aria-label={t("barTitle", { count: items.length })}
      className="fixed bottom-4 left-4 z-40 flex max-w-[calc(100vw-8rem)] flex-wrap items-center gap-2.5 rounded-2xl border border-black/15 bg-white/95 p-3 shadow-[0_14px_40px_rgba(15,79,79,0.18)] backdrop-blur-md sm:max-w-2xl"
    >
      <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0f4f4f]">
        <MdCompareArrows className="size-4 shrink-0" aria-hidden />
        <span>{t("barTitle", { count: items.length })}</span>
      </div>

      <div className="hidden flex-wrap gap-1.5 sm:flex">
        {items.map((item) => (
          <span
            key={item.id}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#fafcfb] px-2.5 py-1 text-[12px] font-medium text-black"
          >
            <span className="max-w-[140px] truncate">{item.title}</span>
            <button
              type="button"
              onClick={() => removeCompare(item.id)}
              aria-label={`${t("remove")} ${item.title}`}
              className="rounded-full p-0.5 text-black/45 hover:text-[#DC2626]"
            >
              <FaTimes className="size-3" aria-hidden />
            </button>
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="rounded-xl bg-[#DC2626] px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#B91C1C]"
        >
          {t("compareNow")}
        </button>
        <button
          type="button"
          onClick={clearCompare}
          className="rounded-xl border border-black/15 px-3 py-2 text-[13px] font-medium text-black/70 hover:bg-black/5"
        >
          {t("clear")}
        </button>
      </div>
    </div>
  );
}
