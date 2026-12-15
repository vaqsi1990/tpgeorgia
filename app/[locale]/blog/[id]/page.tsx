import BlogDetailPage from "@/components/BlogDetailPage";
import JsonLd from "@/components/seo/JsonLd";
import type { AppLocale } from "@/i18n/routing";
import { getPublishedBlogPostById } from "@/lib/blog-db";
import { blogPostingJsonLd, buildPageMetadata } from "@/lib/seo";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale, id } = await params;
  const appLocale = locale as AppLocale;
  const post = await getPublishedBlogPostById(id, appLocale);

  if (!post) {
    return {};
  }

  const isFallbackLocale = appLocale === "zh";

  return buildPageMetadata({
    locale: appLocale,
    pathname: `/blog/${id}`,
    title: post.title,
    description: post.excerpt || post.body,
    ogImage: post.coverImage ?? undefined,
    ogType: "article",
    article: {
      publishedTime: post.createdAt,
      modifiedTime: post.updatedAt,
    },
    availableLocales: post.availableLocales,
    ...(isFallbackLocale
      ? { noIndex: true, follow: true, canonicalLocale: "en" }
      : {}),
  });
}

export default async function BlogDetailRoute({ params }: Props) {
  const { locale, id } = await params;
  const appLocale = locale as AppLocale;
  setRequestLocale(appLocale);

  const post = await getPublishedBlogPostById(id, appLocale);
  if (!post) {
    notFound();
  }

  return (
    <>
      <JsonLd data={blogPostingJsonLd(appLocale, post)} />
      <BlogDetailPage post={post} locale={appLocale} />
    </>
  );
}
