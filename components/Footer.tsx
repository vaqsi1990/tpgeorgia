import { Link } from "@/i18n/navigation";
import { business } from "@/lib/site";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import type { ReactNode } from "react";

const tourLinks = [
  { key: "batumi", href: "/tours/batumi" },
  { key: "tbilisi", href: "/tours/tbilisi" },
  { key: "kutaisi", href: "/tours/kutaisi" },
] as const;

const siteLinks = [
  { key: "places", href: "/places" },
  { key: "experiences", href: "/experiences" },
  { key: "schoolExcursions", href: "/excursions" },
  { key: "winter", href: "/winter" },
  { key: "gallery", href: "/gallery" },
  { key: "blog", href: "/blog" },
  { key: "about", href: "/about" },
  { key: "transfers", href: "/#transfers" },
  { key: "reviews", href: "/#reviews" },
] as const;

function SocialIcon({
  name,
  href,
  colorClass,
  children,
}: {
  name: string;
  href: string;
  colorClass: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={name}
      className={`flex h-11 w-11 items-center justify-center rounded-full transition-opacity hover:opacity-80 ${colorClass}`}
    >
      {children}
    </a>
  );
}

export default async function Footer() {
  const t = await getTranslations("Footer");
  const tHeader = await getTranslations("Header");
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 overflow-hidden border-t border-black/10 bg-white px-4 py-10 text-black sm:px-6 sm:py-12 lg:px-10">
      <div className="relative mx-auto w-full max-w-7xl">
        <Image
          src="/bgimages/pitcher.svg"
          alt=""
          width={260}
          height={260}
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 z-0 w-36 -translate-x-1/2 -translate-y-1/2 opacity-70 sm:w-44 lg:w-52"
        />

        <div className="relative z-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          <div className="space-y-3">
            <p className="font-afacad text-lg font-semibold sm:text-xl">
              {business.name}
            </p>
            <p className="max-w-sm text-[15px] leading-relaxed text-black/80 sm:text-[16px]">
              {t("description")}
            </p>
          </div>

          <nav aria-label={t("siteNav")} className="lg:px-2">
            <h2 className="mb-3 text-[15px] font-semibold uppercase tracking-wide text-black sm:text-[16px]">
              {t("siteNav")}
            </h2>
            <ul className="space-y-2">
              {siteLinks.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-[15px] text-black/80 transition-colors hover:text-brand sm:text-[16px]"
                  >
                    {tHeader(`nav.${item.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t("tourNav")} className="lg:px-2">
            <h2 className="mb-3 text-[15px] font-semibold uppercase tracking-wide text-black sm:text-[16px]">
              {t("tourNav")}
            </h2>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/tours"
                  className="text-[15px] text-black/80 transition-colors hover:text-brand sm:text-[16px]"
                >
                  {tHeader("nav.tours")}
                </Link>
              </li>
              {tourLinks.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-[15px] text-black/80 transition-colors hover:text-brand sm:text-[16px]"
                  >
                    {tHeader(
                      `nav.toursDropdown.${item.key}` as "nav.toursDropdown.batumi",
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="mb-3 text-[15px] font-semibold uppercase tracking-wide text-black sm:text-[16px]">
              {t("contactTitle")}
            </h2>
            <ul className="space-y-2 text-[15px] text-black/80 sm:text-[16px]">
              <li>{t("location")}</li>
              <li>
                <a
                  href={`tel:${business.phone}`}
                  className="transition-colors hover:text-brand"
                >
                  {business.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${business.email}`}
                  className="break-all transition-colors hover:text-brand"
                >
                  {business.email}
                </a>
              </li>
            </ul>
            <div className="mt-4 flex items-center gap-1">
              <SocialIcon
                name="Facebook"
                href={business.facebook}
                colorClass="text-[#1877F2]"
              >
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden>
                  <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97H15.83c-1.491 0-1.956.93-1.956 1.886v2.27h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
                </svg>
              </SocialIcon>
              <SocialIcon
                name="Instagram"
                href={business.instagram}
                colorClass="text-[#E4405F]"
              >
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden>
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </SocialIcon>
              <SocialIcon
                name="TikTok"
                href={business.tiktok}
                colorClass="text-black"
              >
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden>
                  <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.95-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                </svg>
              </SocialIcon>
              <SocialIcon
                name="Tripadvisor"
                href={business.tripadvisor}
                colorClass="text-[#00AA6C]"
              >
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden>
                  <path d="M12.006 4.295c-2.67 0-5.338.784-7.645 2.353H0l1.963 2.135a5.997 5.997 0 0 0 4.04 10.43 5.976 5.976 0 0 0 4.075-1.6L12 19.705l1.922-2.09a5.972 5.972 0 0 0 4.072 1.598 6 6 0 0 0 6-5.998 5.982 5.982 0 0 0-1.957-4.432L24 6.648h-4.35a13.573 13.573 0 0 0-7.644-2.353zM12 6.255c1.531 0 3.063.303 4.504.903C13.943 8.138 12 10.43 12 13.1c0-2.671-1.942-4.962-4.504-5.942A11.72 11.72 0 0 1 12 6.255zM6.002 9.157a4.059 4.059 0 1 1 0 8.118 4.059 4.059 0 0 1 0-8.118zm11.992.002a4.057 4.057 0 1 1 .003 8.115 4.057 4.057 0 0 1-.003-8.115zm-11.992 1.93a2.128 2.128 0 0 0 0 4.256 2.128 2.128 0 0 0 0-4.256zm11.992 0a2.126 2.126 0 1 0-.001 4.252 2.126 2.126 0 0 0 .001-4.252z" />
                </svg>
              </SocialIcon>
              <SocialIcon
                name="WhatsApp"
                href={business.whatsapp}
                colorClass="text-[#25D366]"
              >
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden>
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </SocialIcon>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 border-t border-black/10 pt-5 text-center text-[13px] text-black/60">
          {t("copyright", { year })}
        </div>
      </div>
    </footer>
  );
}
