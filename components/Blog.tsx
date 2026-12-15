import BlogHomeList from "@/components/BlogHomeList";
import ParallaxSection from "@/components/ParallaxSection";
import SectionHeader from "@/components/SectionHeader";
import { Link } from "@/i18n/navigation";
import type { PublicBlogPost } from "@/lib/blog-types";
import { getTranslations } from "next-intl/server";

type BlogProps = {
  posts: PublicBlogPost[];
};

export default async function Blog({ posts }: BlogProps) {
  if (posts.length === 0) {
    return null;
  }

  const t = await getTranslations("Blog");

  return (
    <ParallaxSection
      id="blog"
      tone="light"
      className="bg-white px-4 pt-4 pb-6 text-black sm:px-6 sm:pt-5 sm:pb-8 lg:px-10"
    >
      <div className="mx-auto w-full max-w-7xl">
        <SectionHeader
          title={t("title")}
          description={t("description")}
          className="mb-4 sm:mb-6"
        />
        <BlogHomeList posts={posts} readMoreLabel={t("readMore")} />
        <div className="mt-6 flex justify-center">
          <Link
            href="/blog"
            className="rounded-xl border border-black/20 bg-white px-7 py-2.5 text-[15px] font-medium text-black shadow-[0_4px_24px_rgba(15,79,79,0.06)] transition-colors hover:bg-brand/5 md:text-[18px]"
          >
            {t("allArticles")}
          </Link>
        </div>
      </div>
    </ParallaxSection>
  );
}
