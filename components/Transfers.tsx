import ParallaxSection from "@/components/ParallaxSection";
import SectionHeader from "@/components/SectionHeader";
import TransferCalculator from "@/components/TransferCalculator";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import dynamic from "next/dynamic";
import Image from "next/image";

const TransfersList = dynamic(() => import("@/components/TransfersList"), {
  loading: () => (
    <div
      className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:gap-6"
      aria-hidden
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="h-[420px] animate-pulse rounded-2xl bg-black/[0.04]"
        />
      ))}
    </div>
  ),
});

export default async function Transfers() {
  const t = await getTranslations("Transfers");

  return (
    <ParallaxSection
      id="transfers"
      tone="mint"
      disableContentParallax
      className="relative overflow-hidden bg-gradient-to-b from-white via-[#f0faf7] to-white px-4 pt-4 pb-6 text-black sm:px-6 sm:pt-5 sm:pb-8 lg:px-10"
    >
      <Image
        src="/bgimages/first.png"
        alt=""
        width={320}
        height={320}
        aria-hidden
        className="pointer-events-none absolute -left-2 top-8 z-[1] w-40 sm:left-2 sm:top-10 sm:w-52 lg:left-6 lg:w-64"
      />

      <div className="relative z-10 mx-auto w-full min-w-0 max-w-7xl">
        <SectionHeader
          title={t("title")}
          description={t("description")}
          className="mb-4 sm:mb-6"
        />
        <TransferCalculator compact />
        <TransfersList />
        <div className="mt-6 flex justify-center">
          <Link
            href="/transfers"
            className="rounded-xl border border-black/20 bg-white px-7 py-2.5 text-[15px] font-medium text-black shadow-[0_4px_24px_rgba(15,79,79,0.06)] transition-colors hover:bg-brand/5 md:text-[18px]"
          >
            {t("viewAll")}
          </Link>
        </div>
      </div>
    </ParallaxSection>
  );
}
