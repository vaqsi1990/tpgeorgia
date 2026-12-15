import ParallaxSection from "@/components/ParallaxSection";
import SectionHeader from "@/components/SectionHeader";
import { Link } from "@/i18n/navigation";
import { galleryImages } from "@/lib/gallery-images";
import { getTranslations } from "next-intl/server";
import Image from "next/image";

export default async function GalleryPreview() {
  const t = await getTranslations("Gallery");
  const previewImages = galleryImages.slice(0, 6);
  const remainingCount = Math.max(0, galleryImages.length - previewImages.length);

  return (
    <ParallaxSection
      id="gallery"
      tone="light"
      className="relative overflow-hidden bg-white px-4 py-10 text-black sm:px-6 sm:py-12 lg:px-10"
    >
      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <SectionHeader
          title={t("hero.title")}
          description={t("hero.subtitle")}
          className="mb-6 sm:mb-8"
        />

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {previewImages.map((image, index) => {
            const isLastWithMore =
              index === previewImages.length - 1 && remainingCount > 0;

            return (
              <Link
                key={image.id}
                href="/gallery"
                aria-label={t("imageAlt", { number: image.id })}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-black/10 bg-[#f3f4f4] shadow-[0_4px_24px_rgba(15,79,79,0.06)] transition-[box-shadow] hover:shadow-[0_12px_36px_rgba(15,79,79,0.14)]"
              >
                <Image
                  src={image.src}
                  alt={t("imageAlt", { number: image.id })}
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {isLastWithMore ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/55 backdrop-blur-[1px] transition-colors group-hover:bg-black/45">
                    <span className="font-afacad text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                      {t("morePhotos", { count: remainingCount })}
                    </span>
                  </div>
                ) : null}
              </Link>
            );
          })}
        </div>

        <div className="mt-7 flex justify-center">
          <Link
            href="/gallery"
            className="inline-flex items-center justify-center rounded-xl border border-[#991B1B] bg-[#DC2626] px-7 py-3 text-[16px] font-medium text-white transition-colors hover:bg-[#B91C1C]"
          >
            {t("viewFullGallery")}
          </Link>
        </div>
      </div>
    </ParallaxSection>
  );
}
