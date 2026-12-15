import FadeUp from "@/components/FadeUp";
import ParallaxSection from "@/components/ParallaxSection";
import SectionHeader from "@/components/SectionHeader";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { PublicBlogPost } from "@/lib/blog-types";
import { getTranslations } from "next-intl/server";
import Image from "next/image";

type BlogListPageProps = {
  locale: AppLocale;
  posts: PublicBlogPost[];
};

function formatDate(iso: string, locale: AppLocale): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export default async function BlogListPage({
  locale,
  posts,
}: BlogListPageProps) {
  const [t, tBreadcrumbs] = await Promise.all([
    getTranslations("Blog"),
    getTranslations("Breadcrumbs"),
  ]);

  return (
    <ParallaxSection
      as="main"
      tone="light"
      disableContentParallax
      className="bg-white px-4 pb-20 pt-28 text-black sm:px-6 sm:pb-24 sm:pt-32 lg:px-10 lg:pb-28 lg:pt-36"
    >
      <div className="mx-auto w-full max-w-7xl">
        <Breadcrumbs
          locale={locale}
          items={[
            { name: tBreadcrumbs("home"), path: "" },
            { name: t("title"), path: "/blog" },
          ]}
          className="mb-4 flex justify-center sm:justify-start"
        />

        <SectionHeader
          as="h1"
          trigger="load"
          title={t("title")}
          description={t("pageDescription")}
        />

        {posts.length === 0 ? (
          <p className="rounded-2xl border border-black/10 bg-white px-6 py-12 text-center text-[16px] text-black/70 md:text-[18px]">
            {t("empty")}
          </p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => (
              <li key={post.id}>
                <FadeUp trigger="load" delay={index * 40} className="h-full">
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_4px_24px_rgba(15,79,79,0.06)] transition-[box-shadow] hover:shadow-[0_12px_36px_rgba(15,79,79,0.12)]">
                    {post.coverImage ? (
                      <Link
                        href={`/blog/${post.id}`}
                        aria-label={`${post.title} — ${t("readMore")}`}
                        className="relative block aspect-[16/10] overflow-hidden bg-black/5"
                      >
                        <Image
                          src={post.coverImage}
                          alt={post.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>
                    ) : null}
                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <time
                        dateTime={post.createdAt}
                        className="text-[13px] font-medium text-black/50"
                      >
                        {formatDate(post.createdAt, locale)}
                      </time>
                      <h2 className="font-afacad text-2xl font-semibold leading-snug text-black">
                        {post.title}
                      </h2>
                      {post.excerpt ? (
                        <p className="line-clamp-3 flex-1 text-[15px] leading-relaxed text-black/75">
                          {post.excerpt}
                        </p>
                      ) : (
                        <div className="flex-1" />
                      )}
                      <Link
                        href={`/blog/${post.id}`}
                        aria-label={`${post.title} — ${t("readMore")}`}
                        className="mt-2 inline-flex w-full items-center justify-center rounded-xl border border-[#991B1B] bg-[#DC2626] py-2.5 text-center text-[15px] font-medium text-white transition-colors hover:bg-[#B91C1C]"
                      >
                        {t("readMore")}
                      </Link>
                    </div>
                  </article>
                </FadeUp>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ParallaxSection>
  );
}
