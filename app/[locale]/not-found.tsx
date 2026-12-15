import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";

export default async function LocaleNotFound() {
  const t = await getTranslations("NotFound");

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-white px-4 pb-20 pt-32 text-black sm:px-6 lg:px-10">
      <div className="mx-auto max-w-xl text-center">
        <p className="font-afacad text-6xl font-semibold text-[#DC2626] sm:text-7xl">
          404
        </p>
        <h1 className="font-afacad mt-3 text-3xl font-semibold tracking-tight text-black sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-4 text-[16px] leading-relaxed text-black/75 md:text-[18px]">
          {t("description")}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-[#991B1B] bg-[#DC2626] px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-[#B91C1C]"
          >
            {t("backHome")}
          </Link>
          <Link
            href="/tours"
            className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white px-5 py-3 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
          >
            {t("browseTours")}
          </Link>
          <Link
            href="/excursions"
            className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white px-5 py-3 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
          >
            {t("browseExcursions")}
          </Link>
          <Link
            href="/places"
            className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white px-5 py-3 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
          >
            {t("browsePlaces")}
          </Link>
        </div>
      </div>
    </main>
  );
}
