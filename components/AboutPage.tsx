import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { galleryImages } from "@/lib/gallery-images";
import { getTranslations } from "next-intl/server";
import Image from "next/image";

const whyUsKeys = ["localExperience", "qualityService", "tailoredTravel"] as const;

type AboutPageProps = {
  locale: AppLocale;
};

export default async function AboutPage({ locale }: AboutPageProps) {
  const [t, tGallery, tBreadcrumbs, tNotFound] = await Promise.all([
    getTranslations("About"),
    getTranslations("Gallery"),
    getTranslations("Breadcrumbs"),
    getTranslations("NotFound"),
  ]);
  const previewImages = galleryImages.slice(6, 10);

  return (
    <main className="bg-white px-4 pb-20 pt-28 text-black sm:px-6 sm:pb-24 sm:pt-32 lg:px-10 lg:pb-28 lg:pt-36">
      <div className="mx-auto w-full max-w-3xl">
        <Breadcrumbs
          locale={locale}
          items={[
            { name: tBreadcrumbs("home"), path: "" },
            { name: t("intro.sectionTitle"), path: "/about" },
          ]}
          className="mb-6 flex justify-center sm:justify-start"
        />

        <h1 className="font-afacad mb-4 text-center text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          {t("hero.title")}
        </h1>
        <p className="mb-12 text-center text-[15px] leading-relaxed text-black/80 md:mb-16 md:text-[18px]">
          {t("hero.tagline")}
        </p>

        <h2 className="font-afacad mb-3 text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("intro.sectionTitle")}
        </h2>
        <p className="mb-4 text-[15px] font-medium leading-relaxed md:text-[18px]">
          {t("intro.subtitle")}
        </p>
        <p className="mb-10 text-[15px] leading-relaxed text-black/90 md:mb-12 md:text-[18px]">
          {t("intro.description")}
        </p>

        <h2 className="font-afacad mb-8 text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("whyUs.title")}
        </h2>

        <div className="space-y-8 text-[15px] leading-relaxed text-black/90 md:text-[18px]">
          {whyUsKeys.map((key) => (
            <div key={key}>
              <h3 className="font-afacad mb-3 text-xl font-semibold sm:text-[1.35rem]">
                {t(`whyUs.${key}.title`)}
              </h3>
              <p>{t(`whyUs.${key}.description`)}</p>
            </div>
          ))}
        </div>

        <nav
          aria-label={t("intro.sectionTitle")}
          className="mt-10 flex flex-wrap gap-3"
        >
          <Link
            href="/tours"
            className="inline-flex items-center justify-center rounded-xl border border-[#991B1B] bg-[#DC2626] px-5 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-[#B91C1C]"
          >
            {tNotFound("browseTours")}
          </Link>
          <Link
            href="/excursions"
            className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white px-5 py-2.5 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
          >
            {tNotFound("browseExcursions")}
          </Link>
          <Link
            href="/places"
            className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white px-5 py-2.5 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
          >
            {tNotFound("browsePlaces")}
          </Link>
        </nav>

        <section className="mt-14 border-t border-black/10 pt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-afacad text-2xl font-semibold tracking-tight sm:text-3xl">
                {tGallery("hero.title")}
              </h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-black/75 md:text-[16px]">
                {tGallery("hero.subtitle")}
              </p>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center justify-center rounded-xl border border-[#991B1B] bg-[#DC2626] px-5 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-[#B91C1C]"
            >
              {tGallery("viewFullGallery")}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {previewImages.map((image) => (
              <Link
                key={image.id}
                href="/gallery"
                aria-label={tGallery("imageAlt", { number: image.id })}
                className="group relative aspect-square overflow-hidden rounded-2xl border border-black/10 bg-[#f3f4f4]"
              >
                <Image
                  src={image.src}
                  alt={tGallery("imageAlt", { number: image.id })}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
