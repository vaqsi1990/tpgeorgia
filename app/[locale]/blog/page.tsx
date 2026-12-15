import BlogListPage from "@/components/BlogListPage";
import JsonLd from "@/components/seo/JsonLd";
import type { AppLocale } from "@/i18n/routing";
import { listPublishedBlogPosts } from "@/lib/blog-db";
import { blogLocales } from "@/lib/blog-types";
import { buildPageMetadata, collectionPageJsonLd } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const appLocale = locale as AppLocale;
  const t = await getTranslations({ locale: appLocale, namespace: "Blog" });
  const isFallbackLocale = appLocale === "zh";

  return buildPageMetadata({
    locale: appLocale,
    pathname: "/blog",
    title: t("metadata.title"),
    description: t("metadata.description"),
    availableLocales: blogLocales,
    ...(isFallbackLocale
      ? { noIndex: true, follow: true, canonicalLocale: "en" }
      : {}),
  });
}

export default async function BlogIndexRoute({ params }: Props) {
  const { locale } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  const [t, posts] = await Promise.all([
    getTranslations({ locale: appLocale, namespace: "Blog" }),
    listPublishedBlogPosts(appLocale),
  ]);

  return (
    <>
      <JsonLd
        data={collectionPageJsonLd(appLocale, {
          pathname: "/blog",
          name: t("title"),
          description: t("metadata.description"),
          items: posts.map((post) => ({
            name: post.title,
            path: `/blog/${post.id}`,
          })),
        })}
      />
      <BlogListPage locale={appLocale} posts={posts} />
    </>
  );
}
