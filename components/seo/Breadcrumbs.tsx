import JsonLd from "@/components/seo/JsonLd";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { breadcrumbJsonLd, type BreadcrumbItem } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

type BreadcrumbsProps = {
  locale: AppLocale;
  items: BreadcrumbItem[];
  variant?: "light" | "dark";
  className?: string;
};

export default async function Breadcrumbs({
  locale,
  items,
  variant = "light",
  className = "",
}: BreadcrumbsProps) {
  const t = await getTranslations({ locale, namespace: "Breadcrumbs" });
  const linkColor =
    variant === "dark"
      ? "text-white/80 hover:text-white"
      : "text-black/60 hover:text-black";
  const currentColor =
    variant === "dark" ? "text-white font-medium" : "text-black/90 font-medium";
  const separatorColor =
    variant === "dark" ? "text-white/50" : "text-black/35";

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(locale, items)} />
      <nav aria-label={t("label")} className={className}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] sm:text-[14px]">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={item.path} className="inline-flex items-center gap-2">
                {index > 0 ? (
                  <span aria-hidden className={separatorColor}>
                    /
                  </span>
                ) : null}
                {isLast ? (
                  <span aria-current="page" className={currentColor}>
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={item.path}
                    className={`transition-colors ${linkColor}`}
                  >
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
