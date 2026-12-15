import FadeUp from "@/components/FadeUp";
import ParallaxSection from "@/components/ParallaxSection";
import SectionHeader from "@/components/SectionHeader";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import {
  filterToursByExperience,
  getExperienceCardImage,
  tourExperienceIds,
} from "@/data/tour-experiences";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { listTours } from "@/lib/catalog-db";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";

export default async function ExperiencesOverviewPage() {
  const [t, tBreadcrumbs, locale, tours] = await Promise.all([
    getTranslations("Experiences"),
    getTranslations("Breadcrumbs"),
    getLocale(),
    listTours(),
  ]);
  const appLocale = locale as AppLocale;

  const cards = tourExperienceIds.map((experience) => {
    const matchingTours = filterToursByExperience(tours, experience);
    return {
      slug: experience,
      title: t(`items.${experience}.title`),
      description: t(`items.${experience}.description`),
      count: matchingTours.length,
      image: getExperienceCardImage(experience, matchingTours),
    };
  });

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
          ]}
          className="mb-4 flex justify-center sm:justify-start"
        />
        <SectionHeader
          as="h1"
          trigger="load"
          title={t("title")}
          description={t("description")}
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, index) => (
            <FadeUp key={card.slug} trigger="load" delay={index * 40}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_4px_24px_rgba(15,79,79,0.06)] transition-[box-shadow,transform] duration-300 hover:shadow-[0_12px_36px_rgba(15,79,79,0.14)]">
                <Link
                  href={`/experiences/${card.slug}`}
                  aria-label={`${card.title} — ${t("explore")}`}
                  className="relative block aspect-[4/3] overflow-hidden bg-[#f3f4f4]"
                >
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10"
                    aria-hidden
                  />
                  <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
                    <span className="w-fit rounded-full bg-white/20 px-3 py-1 text-[13px] font-medium text-white backdrop-blur-sm">
                      {t("tourCount", { count: card.count })}
                    </span>
                    <h2 className="font-afacad text-2xl font-semibold leading-snug text-white">
                      {card.title}
                    </h2>
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <p className="mb-4 flex-1 text-[15px] leading-relaxed text-black/75">
                    {card.description}
                  </p>
                  <Link
                    href={`/experiences/${card.slug}`}
                    aria-label={`${card.title} — ${t("explore")}`}
                    className="inline-flex w-full items-center justify-center rounded-xl border border-[#991B1B] bg-[#DC2626] px-4 py-2.5 text-center text-[15px] font-medium text-white transition-colors hover:bg-[#B91C1C]"
                  >
                    {t("explore")}
                  </Link>
                </div>
              </article>
            </FadeUp>
          ))}
        </div>
      </div>
    </ParallaxSection>
  );
}
