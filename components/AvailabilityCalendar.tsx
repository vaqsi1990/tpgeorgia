"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { FaCalendarAlt, FaChevronLeft, FaChevronRight } from "react-icons/fa";

type AvailabilityCalendarProps = {
  value: string;
  minDate: string;
  onChange: (nextDate: string) => void;
  disabled?: boolean;
};

type SeasonKey = "winter" | "spring" | "summer" | "autumn";

function seasonForMonth(monthIndex: number): SeasonKey {
  if (monthIndex === 11 || monthIndex <= 1) return "winter";
  if (monthIndex <= 4) return "spring";
  if (monthIndex <= 7) return "summer";
  return "autumn";
}

function parseIsoDate(iso: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
    day: Number(match[3]),
  };
}

function formatIsoDate(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

export default function AvailabilityCalendar({
  value,
  minDate,
  onChange,
  disabled = false,
}: AvailabilityCalendarProps) {
  const t = useTranslations("Calendar");
  const locale = useLocale();

  const initialParsed = parseIsoDate(value) ?? parseIsoDate(minDate);
  const [viewYear, setViewYear] = useState(
    initialParsed?.year ?? new Date().getFullYear(),
  );
  const [viewMonth, setViewMonth] = useState(
    initialParsed?.month ?? new Date().getMonth(),
  );
  const [isExpanded, setIsExpanded] = useState(false);

  const monthTitle = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
      }).format(new Date(viewYear, viewMonth, 1)),
    [locale, viewYear, viewMonth],
  );

  const weekdays = t.raw("weekdays") as string[];
  const activeSeasonKey = seasonForMonth(
    parseIsoDate(value)?.month ?? viewMonth,
  );

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayJs = new Date(viewYear, viewMonth, 1).getDay();
  const leadingEmpty = (firstDayJs + 6) % 7;

  const cells: Array<{ day: number; iso: string } | null> = [
    ...Array.from({ length: leadingEmpty }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      return { day, iso: formatIsoDate(viewYear, viewMonth, day) };
    }),
  ];

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between rounded-xl border border-black/15 bg-white px-4 py-3 text-left text-[15px] text-black outline-none transition-colors hover:border-[#0f4f4f]/40 focus:border-[#DC2626] disabled:opacity-60"
      >
        <span className="flex items-center gap-2.5">
          <FaCalendarAlt className="size-4 text-[#0f4f4f]" aria-hidden />
          <span className={value ? "font-medium text-black" : "text-black/45"}>
            {value || t("selectDate")}
          </span>
        </span>
        <span className="rounded-full bg-[#38ab8a]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#0f4f4f]">
          {t(`seasons.${activeSeasonKey}.badge`)}
        </span>
      </button>

      {isExpanded ? (
        <div className="rounded-2xl border border-black/10 bg-[#fafcfb] p-3.5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={prevMonth}
              aria-label={t("prevMonth")}
              className="flex size-8 items-center justify-center rounded-lg border border-black/10 bg-white text-black/75 hover:bg-black/5"
            >
              <FaChevronLeft className="size-3.5" aria-hidden />
            </button>
            <span className="font-afacad text-lg font-semibold capitalize text-black">
              {monthTitle}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              aria-label={t("nextMonth")}
              className="flex size-8 items-center justify-center rounded-lg border border-black/10 bg-white text-black/75 hover:bg-black/5"
            >
              <FaChevronRight className="size-3.5" aria-hidden />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase text-black/50">
            {weekdays.map((wd) => (
              <span key={wd} className="py-1">
                {wd}
              </span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((cell, index) => {
              if (!cell) {
                return <span key={`empty-${index}`} className="h-9" />;
              }
              const isPast = cell.iso < minDate;
              const isSelected = cell.iso === value;
              const isToday = cell.iso === minDate;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={isPast}
                  onClick={() => {
                    onChange(cell.iso);
                    setIsExpanded(false);
                  }}
                  aria-pressed={isSelected}
                  className={`flex h-9 items-center justify-center rounded-lg text-[13px] font-medium tabular-nums transition-colors disabled:cursor-not-allowed disabled:text-black/25 ${
                    isSelected
                      ? "bg-[#DC2626] font-bold text-white shadow-sm"
                      : isToday
                        ? "border border-[#0f4f4f]/40 bg-white text-[#0f4f4f] hover:bg-[#0f4f4f]/10"
                        : "bg-white text-black hover:bg-[#38ab8a]/15"
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/8 pt-2.5 text-[12px]">
            <button
              type="button"
              onClick={() => {
                onChange(minDate);
                const parsed = parseIsoDate(minDate);
                if (parsed) {
                  setViewYear(parsed.year);
                  setViewMonth(parsed.month);
                }
              }}
              className="font-semibold text-[#0f4f4f] hover:underline"
            >
              {t("today")}
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange("")}
                className="font-medium text-black/60 hover:text-[#DC2626]"
              >
                {t("clear")}
              </button>
            ) : null}
          </div>

          <p className="mt-2.5 rounded-xl bg-[#0f4f4f]/[0.06] px-3 py-2 text-[12px] leading-snug text-[#0f4f4f]">
            <strong className="font-semibold">
              {t(`seasons.${activeSeasonKey}.badge`)}:
            </strong>{" "}
            {t(`seasons.${activeSeasonKey}.tip`)}
          </p>
        </div>
      ) : null}
    </div>
  );
}
