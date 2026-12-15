import { tourExperienceIds } from "@/data/tour-experiences";
import { tourDestinationIds } from "@/data/tour-destinations";
import { routing, type AppLocale } from "@/i18n/routing";
import { blogLocales } from "@/lib/blog-types";
import { staticPublicPlaces } from "@/lib/places-static";
import { prisma } from "@/lib/prisma";
import { hreflangMapForPath, localizedUrlForPath, type PagePath } from "@/lib/site";
import type { MetadataRoute } from "next";

export const revalidate = 3600;

type SitemapTarget = {
  pathname: PagePath;
  priority: number;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  lastModified?: Date;
  locales?: readonly AppLocale[];
};

const staticCoreRoutes: SitemapTarget[] = [
  { pathname: "", priority: 1, changeFrequency: "weekly" },
  { pathname: "/tours", priority: 0.9, changeFrequency: "weekly" },
  ...tourDestinationIds.map((dest) => ({
    pathname: `/tours/${dest}` as PagePath,
    priority: 0.85,
    changeFrequency: "weekly" as const,
  })),
  { pathname: "/excursions", priority: 0.9, changeFrequency: "weekly" },
  { pathname: "/experiences", priority: 0.85, changeFrequency: "weekly" },
  ...tourExperienceIds.map((exp) => ({
    pathname: `/experiences/${exp}` as PagePath,
    priority: 0.8,
    changeFrequency: "monthly" as const,
  })),
  { pathname: "/places", priority: 0.85, changeFrequency: "weekly" },
  { pathname: "/transfers", priority: 0.85, changeFrequency: "monthly" },
  { pathname: "/winter", priority: 0.85, changeFrequency: "monthly" },
  { pathname: "/about", priority: 0.7, changeFrequency: "monthly" },
  { pathname: "/gallery", priority: 0.7, changeFrequency: "monthly" },
  {
    pathname: "/blog",
    priority: 0.8,
    changeFrequency: "weekly",
    locales: blogLocales,
  },
];

async function getDynamicTargets(): Promise<SitemapTarget[]> {
  try {
    const [tours, excursions, places, blogPosts] = await Promise.all([
      prisma.tour.findMany({
        select: { id: true, updatedAt: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.excursion.findMany({
        select: { id: true, updatedAt: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.place.findMany({
        where: { published: true },
        select: {
          id: true,
          updatedAt: true,
          attractions: { select: { slug: true }, orderBy: { sortOrder: "asc" } },
        },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
      prisma.blogPost.findMany({
        where: { published: true },
        select: {
          id: true,
          updatedAt: true,
          translations: { select: { locale: true, title: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const targets: SitemapTarget[] = [];

    for (const tour of tours) {
      targets.push({
        pathname: `/tours/${tour.id}`,
        priority: 0.85,
        changeFrequency: "weekly",
        lastModified: tour.updatedAt,
      });
    }

    for (const excursion of excursions) {
      targets.push({
        pathname: `/excursions/${excursion.id}`,
        priority: 0.85,
        changeFrequency: "weekly",
        lastModified: excursion.updatedAt,
      });
    }

    if (places.length > 0) {
      for (const place of places) {
        targets.push({
          pathname: `/places/${place.id}`,
          priority: 0.8,
          changeFrequency: "monthly",
          lastModified: place.updatedAt,
        });
        for (const attraction of place.attractions) {
          targets.push({
            pathname: `/places/${place.id}/${attraction.slug}`,
            priority: 0.75,
            changeFrequency: "monthly",
            lastModified: place.updatedAt,
          });
        }
      }
    } else {
      for (const place of staticPublicPlaces(routing.defaultLocale)) {
        targets.push({
          pathname: `/places/${place.id}`,
          priority: 0.8,
          changeFrequency: "monthly",
        });
        for (const attraction of place.attractions) {
          targets.push({
            pathname: `/places/${place.id}/${attraction.slug}`,
            priority: 0.75,
            changeFrequency: "monthly",
          });
        }
      }
    }

    for (const post of blogPosts) {
      const locales = blogLocales.filter((loc) =>
        post.translations.some(
          (item) => item.locale === loc && item.title.trim().length > 0,
        ),
      );
      if (locales.length === 0) continue;

      targets.push({
        pathname: `/blog/${post.id}`,
        priority: 0.75,
        changeFrequency: "monthly",
        lastModified: post.updatedAt,
        locales,
      });
    }

    return targets;
  } catch (error) {
    console.error("Failed to build dynamic sitemap entries.", error);
    const fallbackTargets: SitemapTarget[] = [];
    for (const place of staticPublicPlaces(routing.defaultLocale)) {
      fallbackTargets.push({
        pathname: `/places/${place.id}`,
        priority: 0.8,
        changeFrequency: "monthly",
      });
      for (const attraction of place.attractions) {
        fallbackTargets.push({
          pathname: `/places/${place.id}/${attraction.slug}`,
          priority: 0.75,
          changeFrequency: "monthly",
        });
      }
    }
    return fallbackTargets;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const dynamicTargets = await getDynamicTargets();
  const allTargets = [...staticCoreRoutes, ...dynamicTargets];
  const entries: MetadataRoute.Sitemap = [];

  for (const target of allTargets) {
    const targetLocales = target.locales ?? routing.locales;
    const languages = hreflangMapForPath(target.pathname, targetLocales);

    for (const locale of targetLocales) {
      entries.push({
        url: localizedUrlForPath(locale, target.pathname),
        ...(target.lastModified ? { lastModified: target.lastModified } : {}),
        changeFrequency: target.changeFrequency,
        priority: target.priority,
        alternates: {
          languages,
        },
      });
    }
  }

  return entries;
}
