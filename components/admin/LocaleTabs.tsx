"use client";

import { localeLabels, routing, type AppLocale } from "@/i18n/routing";

type LocaleTabsProps = {
  active: AppLocale;
  onChange: (locale: AppLocale) => void;
  filledLocales?: Partial<Record<AppLocale, boolean>>;
};

export default function LocaleTabs({
  active,
  onChange,
  filledLocales,
}: LocaleTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {routing.locales.map((locale) => {
        const isActive = active === locale;
        const isFilled = filledLocales?.[locale];

        return (
          <button
            key={locale}
            type="button"
            onClick={() => onChange(locale)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[15px] font-medium transition-colors md:text-[16px] ${
              isActive
                ? "bg-[#DC2626] text-white"
                : "border border-black/15 bg-white text-black hover:bg-black/5"
            }`}
          >
            <span>{localeLabels[locale]}</span>
            {filledLocales ? (
              isFilled ? (
                <span
                  aria-label="შევსებულია"
                  className={`text-[13px] font-bold ${
                    isActive ? "text-white" : "text-green-700"
                  }`}
                >
                  ✓
                </span>
              ) : (
                <span
                  aria-label="ცარიელია"
                  className={`size-1.5 rounded-full ${
                    isActive ? "bg-white/60" : "bg-black/25"
                  }`}
                />
              )
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
