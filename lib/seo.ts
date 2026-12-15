import type { Metadata } from "next";
import { isEurTour } from "@/data/tours";
import type { WinterTourCopy } from "@/data/winter-tour";
import { routing, type AppLocale } from "@/i18n/routing";
import type { StoredExcursionRecord, StoredTourRecord } from "@/lib/admin-types";
import type { PublicBlogPost } from "@/lib/blog-types";
import type { PublicAttraction, PublicPlace } from "@/lib/place-types";
import { summarizeRatings } from "@/lib/review-stats-types";
import type { ReviewRecord } from "@/lib/review-types";
import {
  absoluteUrl,
  business,
  businessSameAs,
  getSiteUrl,
  hreflangMapForPath,
  localizedUrl,
  localizedUrlForPath,
  siteName,
  type PagePath,
} from "@/lib/site";

const defaultOgImage = "/images/1.png";

const ogLocaleMap: Record<AppLocale, string> = {
  ka: "ka_GE",
  en: "en_US",
  ru: "ru_RU",
  zh: "zh_CN",
};

export function truncateDescription(text: string, maxLength = 158): string {
  const collapsed = text.replace(/\s+/g, " ").trim();
  if (collapsed.length <= maxLength) return collapsed;

  const slice = collapsed.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const boundary = lastSpace > Math.floor(maxLength * 0.6) ? lastSpace : maxLength - 1;
  return `${slice.slice(0, boundary).trimEnd()}…`;
}

function resolveAbsoluteImage(image: string): string {
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }
  return absoluteUrl(image);
}

type PageMetadataInput = {
  locale: AppLocale;
  pathname: PagePath;
  title: string;
  description: string;
  ogImage?: string;
  noIndex?: boolean;
  follow?: boolean;
  ogType?: "website" | "article";
  article?: {
    publishedTime?: string;
    modifiedTime?: string;
    authors?: string[];
  };
  availableLocales?: readonly AppLocale[];
  canonicalLocale?: AppLocale;
};

export function buildPageMetadata({
  locale,
  pathname,
  title,
  description,
  ogImage = defaultOgImage,
  noIndex = false,
  follow,
  ogType = "website",
  article,
  availableLocales,
  canonicalLocale,
}: PageMetadataInput): Metadata {
  const effectiveCanonicalLocale = canonicalLocale ?? locale;
  const canonical = localizedUrlForPath(effectiveCanonicalLocale, pathname);
  const imageUrl = resolveAbsoluteImage(ogImage);
  const cleanDescription = truncateDescription(description);

  const resolvedTitle = title.includes(`| ${siteName}`)
    ? { absolute: title }
    : title;
  const socialTitle =
    typeof resolvedTitle === "string" ? resolvedTitle : title;

  const localesForAlternates = availableLocales ?? routing.locales;
  const alternateOgLocales = localesForAlternates
    .filter((loc) => loc !== locale)
    .map((loc) => ogLocaleMap[loc]);

  const includeLanguages = !noIndex || canonicalLocale !== undefined;

  return {
    title: resolvedTitle,
    description: cleanDescription,
    alternates: {
      canonical,
      ...(includeLanguages
        ? { languages: hreflangMapForPath(pathname, localesForAlternates) }
        : {}),
    },
    openGraph:
      ogType === "article"
        ? {
            type: "article",
            locale: ogLocaleMap[locale],
            ...(alternateOgLocales.length > 0
              ? { alternateLocale: alternateOgLocales }
              : {}),
            url: canonical,
            siteName,
            title: socialTitle,
            description: cleanDescription,
            ...(article?.publishedTime
              ? { publishedTime: article.publishedTime }
              : {}),
            ...(article?.modifiedTime
              ? { modifiedTime: article.modifiedTime }
              : {}),
            ...(article?.authors ? { authors: article.authors } : {}),
            images: [
              {
                url: imageUrl,
                alt: socialTitle,
              },
            ],
          }
        : {
            type: "website",
            locale: ogLocaleMap[locale],
            ...(alternateOgLocales.length > 0
              ? { alternateLocale: alternateOgLocales }
              : {}),
            url: canonical,
            siteName,
            title: socialTitle,
            description: cleanDescription,
            images: [
              {
                url: imageUrl,
                ...(ogImage === defaultOgImage
                  ? { width: 1200, height: 630 }
                  : {}),
                alt: socialTitle,
              },
            ],
          },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: cleanDescription,
      images: [imageUrl],
    },
    robots: noIndex
      ? {
          index: false,
          follow: follow ?? false,
          googleBot: {
            index: false,
            follow: follow ?? false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
  };
}

export function organizationJsonLd(locale: AppLocale) {
  return {
    "@context": "https://schema.org",
    "@type": ["TravelAgency", "LocalBusiness"],
    "@id": `${getSiteUrl()}/#organization`,
    name: business.name,
    legalName: business.legalName,
    url: localizedUrl(locale, ""),
    logo: absoluteUrl("/images/logo.png"),
    image: absoluteUrl(defaultOgImage),
    telephone: business.phone,
    email: business.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: business.address.locality,
      addressRegion: business.address.region,
      addressCountry: business.address.country,
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: business.phone,
      email: business.email,
      contactType: "customer service",
      availableLanguage: [...routing.locales],
    },
    sameAs: [...businessSameAs],
    areaServed: {
      "@type": "Country",
      name: "Georgia",
    },
  };
}

export function websiteJsonLd(locale: AppLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${getSiteUrl()}/#website`,
    name: siteName,
    url: localizedUrl(locale, ""),
    publisher: {
      "@id": `${getSiteUrl()}/#organization`,
    },
    inLanguage: locale,
  };
}

export type BreadcrumbItem = {
  name: string;
  path: PagePath;
};

export function breadcrumbJsonLd(locale: AppLocale, items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: localizedUrlForPath(locale, item.path),
    })),
  };
}

function buildReviewsSchemaData(reviews: ReviewRecord[]) {
  if (reviews.length === 0) return {};

  const summary = summarizeRatings(reviews.map((review) => review.rating));
  return {
    ...(summary
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: summary.averageRating,
            reviewCount: summary.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    review: reviews.slice(0, 10).map((review) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: review.authorName,
      },
      reviewRating: {
        "@type": "Rating",
        ratingValue: review.rating,
        bestRating: 5,
        worstRating: 1,
      },
      reviewBody: review.text,
      datePublished: review.createdAt,
    })),
  };
}

export function tourJsonLd(
  locale: AppLocale,
  tour: StoredTourRecord,
  reviews: ReviewRecord[] = [],
) {
  const content = tour.content[locale] ?? tour.content.ka;
  const pageUrl = localizedUrlForPath(locale, `/tours/${tour.id}`);
  const images = tour.images
    .filter((url) => url && url.trim() !== "")
    .map(resolveAbsoluteImage);

  const itineraryItems = content.sections.flatMap((section) =>
    section.days
      .map((day) => day.label?.trim() || day.description?.trim())
      .filter((item): item is string => Boolean(item)),
  );
  const fallbackOutline = content.outline.filter((item) => item.trim().length > 0);
  const steps = itineraryItems.length > 0 ? itineraryItems : fallbackOutline;

  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: content.title,
    description: truncateDescription(
      content.subtitle || content.routeLabel || content.title,
      260,
    ),
    url: pageUrl,
    inLanguage: locale,
    ...(images.length > 0 ? { image: images } : {}),
    provider: {
      "@id": `${getSiteUrl()}/#organization`,
    },
    ...(steps.length > 0
      ? {
          itinerary: {
            "@type": "ItemList",
            numberOfItems: steps.length,
            itemListElement: steps.map((step, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: step,
            })),
          },
        }
      : {}),
    ...(tour.meta.priceFrom > 0
      ? {
          offers: {
            "@type": "Offer",
            price: tour.meta.priceFrom,
            priceCurrency: isEurTour(tour.id) ? "EUR" : "GEL",
            availability: "https://schema.org/InStock",
            url: pageUrl,
          },
        }
      : {}),
    ...buildReviewsSchemaData(reviews),
  };
}

export function excursionJsonLd(
  locale: AppLocale,
  excursion: StoredExcursionRecord,
  reviews: ReviewRecord[] = [],
) {
  const content = excursion.content[locale] ?? excursion.content.ka;
  const pageUrl = localizedUrlForPath(locale, `/excursions/${excursion.id}`);
  const images = excursion.images
    .filter((url) => url && url.trim() !== "")
    .map(resolveAbsoluteImage);
  const highlights = content.highlights.filter((item) => item.trim().length > 0);

  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: content.title,
    description: truncateDescription(
      highlights.slice(0, 2).join(" • ") || content.title,
      260,
    ),
    touristType: "School groups",
    url: pageUrl,
    inLanguage: locale,
    ...(images.length > 0 ? { image: images } : {}),
    provider: {
      "@id": `${getSiteUrl()}/#organization`,
    },
    ...(highlights.length > 0
      ? {
          itinerary: {
            "@type": "ItemList",
            numberOfItems: highlights.length,
            itemListElement: highlights.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item,
            })),
          },
        }
      : {}),
    ...(excursion.meta.priceFrom > 0
      ? {
          offers: {
            "@type": "Offer",
            price: excursion.meta.priceFrom,
            priceCurrency: "GEL",
            availability: "https://schema.org/InStock",
            url: pageUrl,
          },
        }
      : {}),
    ...buildReviewsSchemaData(reviews),
  };
}

export function winterTourJsonLd(locale: AppLocale, copy: WinterTourCopy) {
  const pageUrl = localizedUrlForPath(locale, "/winter");
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: copy.title,
    description: truncateDescription(copy.intro.join(" "), 260),
    url: pageUrl,
    inLanguage: locale,
    image: [absoluteUrl("/winter2.png")],
    provider: {
      "@id": `${getSiteUrl()}/#organization`,
    },
    itinerary: {
      "@type": "ItemList",
      numberOfItems: copy.days.length,
      itemListElement: copy.days.map((day, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${day.day}: ${day.title}`,
      })),
    },
    offers: {
      "@type": "Offer",
      price: 1083,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: pageUrl,
    },
  };
}

export function blogPostingJsonLd(locale: AppLocale, post: PublicBlogPost) {
  const pageUrl = localizedUrlForPath(locale, `/blog/${post.id}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: truncateDescription(post.excerpt || post.body, 220),
    url: pageUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    inLanguage: locale,
    ...(post.coverImage ? { image: [resolveAbsoluteImage(post.coverImage)] } : {}),
    author: {
      "@id": `${getSiteUrl()}/#organization`,
    },
    publisher: {
      "@id": `${getSiteUrl()}/#organization`,
    },
  };
}

export function placeJsonLd(locale: AppLocale, place: PublicPlace) {
  const pageUrl = localizedUrlForPath(locale, `/places/${place.id}`);
  const topAttractions = place.attractions.filter((item) => !item.parentId);

  return {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: place.name,
    description: truncateDescription(
      place.lead || place.paragraphs[0] || place.name,
      260,
    ),
    url: pageUrl,
    inLanguage: locale,
    image: [resolveAbsoluteImage(place.image)],
    ...(topAttractions.length > 0
      ? {
          containsPlace: topAttractions.map((attraction) => ({
            "@type": "TouristAttraction",
            name: attraction.name,
            url: localizedUrlForPath(
              locale,
              `/places/${place.id}/${attraction.slug}`,
            ),
          })),
        }
      : {}),
  };
}

export function attractionJsonLd(
  locale: AppLocale,
  place: PublicPlace,
  attraction: PublicAttraction,
) {
  const pageUrl = localizedUrlForPath(
    locale,
    `/places/${place.id}/${attraction.slug}`,
  );
  const hasGeo = attraction.mapLat !== null && attraction.mapLng !== null;

  return {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: attraction.name,
    description: truncateDescription(
      attraction.description || `${attraction.name} — ${place.name}`,
      260,
    ),
    url: pageUrl,
    inLanguage: locale,
    image: [resolveAbsoluteImage(attraction.image)],
    containedInPlace: {
      "@type": "TouristDestination",
      name: place.name,
      url: localizedUrlForPath(locale, `/places/${place.id}`),
    },
    ...(hasGeo
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: attraction.mapLat,
            longitude: attraction.mapLng,
          },
        }
      : {}),
    ...(attraction.mapUrl ? { hasMap: attraction.mapUrl } : {}),
  };
}

export function collectionPageJsonLd(
  locale: AppLocale,
  {
    pathname,
    name,
    description,
    items,
    schemaType = "CollectionPage",
  }: {
    pathname: PagePath;
    name: string;
    description: string;
    items?: Array<{ name: string; path: PagePath }>;
    schemaType?: "CollectionPage" | "ImageGallery";
  },
) {
  const pageUrl = localizedUrlForPath(locale, pathname);

  return {
    "@context": "https://schema.org",
    "@type": schemaType,
    name,
    description: truncateDescription(description, 260),
    url: pageUrl,
    inLanguage: locale,
    isPartOf: {
      "@id": `${getSiteUrl()}/#website`,
    },
    ...(items && items.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: items.length,
            itemListElement: items.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.name,
              url: localizedUrlForPath(locale, item.path),
            })),
          },
        }
      : {}),
  };
}

export function aboutPageJsonLd(
  locale: AppLocale,
  { name, description }: { name: string; description: string },
) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name,
    description: truncateDescription(description, 260),
    url: localizedUrlForPath(locale, "/about"),
    inLanguage: locale,
    mainEntity: {
      "@id": `${getSiteUrl()}/#organization`,
    },
  };
}

export function transfersServiceJsonLd(
  locale: AppLocale,
  {
    name,
    description,
    routes,
  }: {
    name: string;
    description: string;
    routes: Array<{ name: string; minPriceGel: number }>;
  },
) {
  const pageUrl = localizedUrlForPath(locale, "/transfers");
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description: truncateDescription(description, 260),
    url: pageUrl,
    serviceType: "Airport Transfer",
    provider: {
      "@id": `${getSiteUrl()}/#organization`,
    },
    areaServed: {
      "@type": "Country",
      name: "Georgia",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name,
      itemListElement: routes.map((route) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: route.name,
        },
        price: route.minPriceGel,
        priceCurrency: "GEL",
        availability: "https://schema.org/InStock",
        url: pageUrl,
      })),
    },
  };
}
