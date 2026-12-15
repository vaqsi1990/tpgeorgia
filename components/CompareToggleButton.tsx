"use client";

import {
  useCompareTours,
  type CompareTourItem,
} from "@/components/CompareToursProvider";
import { useTranslations } from "next-intl";
import { MdCompareArrows } from "react-icons/md";

type CompareToggleButtonProps = {
  item: CompareTourItem;
  className?: string;
};

export default function CompareToggleButton({
  item,
  className = "",
}: CompareToggleButtonProps) {
  const t = useTranslations("CompareTours");
  const { hasCompare, toggleCompare } = useCompareTours();
  const active = hasCompare(item.id);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleCompare(item);
      }}
      aria-pressed={active}
      aria-label={`${active ? t("addedButton") : t("addButton")} — ${item.title}`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-medium transition-colors sm:text-[14px] ${
        active
          ? "border-[#DC2626] bg-[#DC2626]/10 text-[#991B1B]"
          : "border-black/15 bg-white text-black/80 hover:border-[#DC2626]/40 hover:text-[#DC2626]"
      } ${className}`}
    >
      <MdCompareArrows className="size-4 shrink-0" aria-hidden />
      <span>{active ? t("addedButton") : t("addButton")}</span>
    </button>
  );
}
