import ParallaxSection from "@/components/ParallaxSection";
import SectionHeader from "@/components/SectionHeader";
import ToursList from "@/components/ToursList";
import ToursPageContent from "@/components/ToursPageContent";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import {
  buildExperienceHighlightMap,
  filterToursByExperience,
  tourExperienceIds,
  type TourExperience,
} from "@/data/tour-experiences";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { listTours } from "@/lib/catalog-db";
import { getPublishedReviewStatsRecord } from "@/lib/review-db";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";

type ExperienceDetailPageProps = {
  experience: TourExperience;
};

export default async function ExperienceDetailPage({
  experience,
}: ExperienceDetailPageProps) {
  const [t, tBreadcrumbs, locale, tours, reviewStats] = await Promise.all([
    getTranslations("Experiences"),
    getTranslations("Breadcrumbs"),
    getLocale(),
    listTours(),
    getPublishedReviewStatsRecord(),
  ]);
  const appLocale = locale as AppLocale;

  const matchingTours = filterToursByExperience(tours, experience);
  const experienceHighlights = buildExperienceHighlightMap(
    matchingTours,
    experience,
    appLocale,
  );

  return (
    <ParallaxSection
      as="main"
      tone="mint"
      disableContentParallax
      className="relative overflow-hidden bg-white px-4 pb-20 pt-28 text-black sm:px-6 sm:pb-24 sm:pt-32 lg:px-10 lg:pb-28 lg:pt-36"
    >
      <Image
        src="/bgimages/barbecue.svg"
        alt=""
        width={340}
        height={280}
        aria-hidden
        className="pointer-events-none absolute -right-6 top-[45%] z-[1] w-40 opacity-70 sm:right-2 sm:w-52 lg:right-6 lg:w-60"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <Breadcrumbs
          locale={appLocale}
          items={[
            { name: tBreadcrumbs("home"), path: "" },
            { name: t("title"), path: "/experiences" },
            {
              name: t(`items.${experience}.title`),
              path: `/experiences/${experience}`,
            },
          ]}
          className="mb-3 flex justify-center sm:justify-start"
        />
        <div className="mb-4 flex justify-center sm:justify-start">
          <Link
            href="/experiences"
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-1.5 text-[14px] font-medium text-black/80 shadow-sm transition-colors hover:border-[#DC2626]/40 hover:text-[#DC2626]"
          >
            <span aria-hidden>←</span>
            <span>{t("backToAll")}</span>
          </Link>
        </div>

        <SectionHeader
          as="h1"
          trigger="load"
          title={t(`items.${experience}.title`)}
          description={t(`items.${experience}.description`)}
        />

        <nav
          aria-label={t("title")}
          className="mb-8 flex flex-wrap justify-center gap-2"
        >
          <Link
            href="/experiences"
            className="rounded-full border border-black/10 bg-white px-4 py-2 text-[14px] font-medium text-black/80 transition-colors hover:border-[#DC2626]/40 hover:bg-[#DC2626]/[0.04]"
          >
            {t("allExperiences")}
          </Link>
          {tourExperienceIds.map((slug) => {
            const active = slug === experience;
            return (
              <Link
                key={slug}
                href={`/experiences/${slug}`}
                aria-current={active ? "page" : undefined}
                className={`rounded-full border px-4 py-2 text-[14px] font-medium transition-colors ${
                  active
                    ? "border-[#DC2626] bg-[#DC2626] text-white shadow-[0_4px_16px_rgba(220,38,38,0.2)]"
                    : "border-black/10 bg-white text-black/80 hover:border-[#DC2626]/40 hover:bg-[#DC2626]/[0.04]"
                }`}
              >
                {t(`items.${slug}.title`)}
              </Link>
            );
          })}
        </nav>

        {matchingTours.length > 1 ? (
          <ToursPageContent
            initialTours={matchingTours}
            reviewStats={reviewStats}
            cityFilterMode="state"
            experienceHighlights={experienceHighlights}
            headingLevel="h2"
          />
        ) : matchingTours.length === 1 ? (
          <ToursList
            initialTours={matchingTours}
            reviewStats={reviewStats}
            experienceHighlights={experienceHighlights}
            headingLevel="h2"
          />
        ) : (
          <div className="rounded-2xl border border-black/10 bg-white px-6 py-12 text-center shadow-[0_4px_24px_rgba(15,79,79,0.06)]">
            <p className="mb-4 text-[16px] text-black/75 md:text-[18px]">
              {t("emptyCategory")}
            </p>
            <Link
              href="/tours"
              className="inline-flex items-center justify-center rounded-xl border border-[#991B1B] bg-[#DC2626] px-6 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-[#B91C1C]"
            >
              {t("browseAllTours")}
            </Link>
          </div>
        )}
      </div>
    </ParallaxSection>
  );
}
