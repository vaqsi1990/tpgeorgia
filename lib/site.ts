import { routing, type AppLocale } from "@/i18n/routing";

export const siteName = "Tour Provider Georgia";

export const productionSiteUrl = "https://tourprovidergeo.com";

export const business = {
  name: siteName,
  legalName: "Tour Provider Georgia",
  phone: "+995555338807",
  phoneDisplay: "+995 555 33 88 07",
  whatsapp: "https://wa.me/995555338807",
  facebook:
    "https://www.facebook.com/profile.php?id=61591168508430&mibextid=wwXIfr&rdid=Xx2OjXZX94vHv98X&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1KTpzLE2ax%2F%3Fmibextid%3DwwXIfr#",
  instagram:
    "https://www.instagram.com/tourprovidergeorgia1?igsh=MW01Y25waWNoanY4ZQ==",
  tiktok: "https://www.tiktok.com/@tourprovidergeorgia",
  tripadvisor:
    "https://www.tripadvisor.com/Attraction_Review-g297576-d34837072-Reviews-Tour_Provider_Georgia-Batumi_Adjara_Region.html",
  tripadvisorReview:
    "https://www.tripadvisor.com/UserReviewEdit-g297576-d34837072-Tour_Provider_Georgia-Batumi_Adjara_Region.html",
  email: "tourprovidergeorgia@gmail.com",
  address: {
    locality: "Batumi",
    region: "Adjara",
    country: "GE",
  },
} as const;

export const businessSameAs = [
  "https://www.facebook.com/profile.php?id=61591168508430",
  "https://www.instagram.com/tourprovidergeorgia1/",
  "https://www.tiktok.com/@tourprovidergeorgia",
  "https://www.tripadvisor.com/Attraction_Review-g297576-d34837072-Reviews-Tour_Provider_Georgia-Batumi_Adjara_Region.html",
] as const;

export const publicPaths = [
  "",
  "/about",
  "/winter",
  "/gallery",
  "/blog",
  "/tours",
  "/tours/batumi",
  "/tours/tbilisi",
  "/tours/kutaisi",
  "/places",
  "/places/tbilisi",
  "/places/guria",
  "/places/adjara",
  "/places/samegrelo",
  "/experiences",
  "/experiences/horse-riding",
  "/experiences/cooking-masterclasses",
  "/experiences/wine-tasting",
  "/experiences/tea-experiences",
  "/experiences/traditional-crafts",
  "/experiences/local-family-experiences",
  "/experiences/jeep-adventures",
  "/experiences/boat-yacht-trips",
  "/excursions",
  "/transfers",
] as const;

export type PublicPath = (typeof publicPaths)[number];

export type PagePath = PublicPath | `/${string}`;

function normalizeSubpath(pathname: string): string {
  const withLeading = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return withLeading.length > 1 ? withLeading.replace(/\/+$/, "") : withLeading;
}

export function localizedUrlForPath(locale: AppLocale, pathname: PagePath): string {
  if ((publicPaths as readonly string[]).includes(pathname)) {
    return localizedUrl(locale, pathname as PublicPath);
  }

  const normalized = normalizeSubpath(pathname);
  return absoluteUrl(`/${locale}${normalized === "/" ? "" : normalized}`);
}

export function hreflangMapForPath(
  pathname: PagePath,
  locales: readonly AppLocale[] = routing.locales,
): Record<string, string> {
  const languages: Record<string, string> = {};

  for (const locale of locales) {
    languages[locale] = localizedUrlForPath(locale, pathname);
  }

  const xDefaultLocale = locales.includes(routing.defaultLocale)
    ? routing.defaultLocale
    : locales.includes("en")
      ? "en"
      : locales[0];
  if (xDefaultLocale) {
    languages["x-default"] = localizedUrlForPath(xDefaultLocale, pathname);
  }
  return languages;
}

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured) return configured;

  if (process.env.VERCEL_ENV === "production") {
    return productionSiteUrl;
  }

  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.replace(
    /\/$/,
    "",
  );
  if (vercelProduction) {
    return vercelProduction.startsWith("http")
      ? vercelProduction
      : `https://${vercelProduction}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  if (process.env.NODE_ENV === "production") {
    return productionSiteUrl;
  }

  return "http://localhost:3000";
}

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getSiteUrl()}${normalized}`;
}

export function localizedPath(locale: AppLocale, pathname: PublicPath): string {
  const suffix = pathname === "" ? "" : pathname;
  return `/${locale}${suffix}`;
}

export function localizedUrl(locale: AppLocale, pathname: PublicPath): string {
  return absoluteUrl(localizedPath(locale, pathname));
}

export function hreflangMap(pathname: PublicPath): Record<string, string> {
  const languages: Record<string, string> = {};

  for (const locale of routing.locales) {
    languages[locale] = localizedUrl(locale, pathname);
  }

  languages["x-default"] = localizedUrl(routing.defaultLocale, pathname);
  return languages;
}
