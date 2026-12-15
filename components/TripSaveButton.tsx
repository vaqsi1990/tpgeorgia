"use client";

import {
  useTripBuilder,
  type TripBuilderItem,
} from "@/components/TripBuilderProvider";
import { useTranslations } from "next-intl";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";

type TripSaveButtonProps = {
  item: TripBuilderItem;
  compact?: boolean;
  className?: string;
};

export default function TripSaveButton({
  item,
  compact = false,
  className = "",
}: TripSaveButtonProps) {
  const t = useTranslations("TripBuilder");
  const { hasItem, toggleItem } = useTripBuilder();
  const saved = hasItem(item.type, item.id);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleItem(item);
      }}
      aria-pressed={saved}
      aria-label={`${saved ? t("savedButton") : t("saveButton")} — ${item.title}`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border font-medium transition-colors ${
        compact ? "px-3 py-2 text-[13px] sm:text-[14px]" : "w-full px-4 py-2.5 text-[15px]"
      } ${
        saved
          ? "border-[#0f4f4f] bg-[#0f4f4f]/10 text-[#0f4f4f]"
          : "border-black/15 bg-white text-black/80 hover:border-[#0f4f4f]/40 hover:text-[#0f4f4f]"
      } ${className}`}
    >
      {saved ? (
        <FaBookmark className="size-3.5 shrink-0 text-[#0f4f4f]" aria-hidden />
      ) : (
        <FaRegBookmark className="size-3.5 shrink-0" aria-hidden />
      )}
      <span>{saved ? t("savedButton") : t("saveButton")}</span>
    </button>
  );
}
