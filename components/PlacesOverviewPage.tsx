import FadeUp from "@/components/FadeUp";
import GeorgiaMap from "@/components/GeorgiaMap";
import ParallaxSection from "@/components/ParallaxSection";
import SectionHeader from "@/components/SectionHeader";
import SuggestDestinationSection from "@/components/SuggestDestinationSection";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { listPublishedPlaces } from "@/lib/places-db";
import { listPublicSuggestions } from "@/lib/suggestion-db";
import { getTranslations } from "next-intl/server";
import Image from "next/image";

type PlacesOverviewPageProps = {
  locale: AppLocale;
};

export default async function PlacesOverviewPage({
  locale,
}: PlacesOverviewPageProps) {
  const [t, tBreadcrumbs, places, suggestions] = await Promise.all([
    getTranslations("Destinations"),
    getTranslations("Breadcrumbs"),
    listPublishedPlaces(locale),
    listPublicSuggestions(),
  ]);

  return (
    <ParallaxSection
      as="main"
      tone="mint"
      disableContentParallax
      className="relative overflow-hidden bg-white px-4 pb-20 pt-28 text-black sm:px-6 sm:pb-24 sm:pt-32 lg:px-10 lg:pb-28 lg:pt-36"
    >
      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <Breadcrumbs
          locale={locale}
          items={[
            { name: tBreadcrumbs("home"), path: "" },
            { name: t("title"), path: "/places" },
          ]}
          className="mb-4 flex justify-center sm:justify-start"
        />

        <SectionHeader
          as="h1"
          trigger="load"
          title={t("title")}
          description={t("pageDescription")}
        />

        <GeorgiaMap className="mb-10" />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {places.map((place, index) => {
            const topAttractionsCount = place.attractions.filter(
              (item) => !item.parentId,
            ).length;

            return (
              <FadeUp key={place.id} trigger="load" delay={index * 40}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_4px_24px_rgba(15,79,79,0.06)] transition-[box-shadow,transform] duration-300 hover:shadow-[0_12px_36px_rgba(15,79,79,0.14)]">
                  <Link
                    href={`/places/${place.id}`}
                    aria-label={`${place.name} — ${t("explore")}`}
                    className="relative block aspect-[4/3] overflow-hidden bg-[#f3f4f4]"
                  >
                    <Image
                      src={place.image}
                      alt={place.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10"
                      aria-hidden
                    />
                    <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
                      {topAttractionsCount > 0 ? (
                        <span className="w-fit rounded-full bg-white/20 px-3 py-1 text-[13px] font-medium text-white backdrop-blur-sm">
                          {t("attractionsCount", { count: topAttractionsCount })}
                        </span>
                      ) : (
                        <span />
                      )}
                      <h2 className="font-afacad text-2xl font-semibold leading-snug text-white">
                        {place.name}
                      </h2>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    {place.lead ? (
                      <p className="mb-4 flex-1 text-[15px] leading-relaxed text-black/75">
                        {place.lead}
                      </p>
                    ) : null}
                    <Link
                      href={`/places/${place.id}`}
                      aria-label={`${place.name} — ${t("explore")}`}
                      className="mt-auto inline-flex w-full items-center justify-center rounded-xl border border-[#991B1B] bg-[#DC2626] px-4 py-2.5 text-center text-[15px] font-medium text-white transition-colors hover:bg-[#B91C1C]"
                    >
                      {t("explore")}
                    </Link>
                  </div>
                </article>
              </FadeUp>
            );
          })}
        </div>

        <SuggestDestinationSection
          initialSuggestions={suggestions}
          className="mt-12 px-0 sm:px-0 lg:px-0"
        />
      </div>
    </ParallaxSection>
  );
}
