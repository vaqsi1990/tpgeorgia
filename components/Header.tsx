"use client";


import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { tourExperienceIds } from "@/data/tour-experiences";

import { Link, usePathname } from "@/i18n/navigation";
import { business } from "@/lib/site";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const navLinkBaseClass =
  "whitespace-nowrap font-figtree text-[15px] xl:text-[16px] transition-colors hover:text-[#DC2626]";

function getNavLinkClass(active = false) {
  return `${navLinkBaseClass} ${active ? "font-semibold text-[#DC2626]" : "font-medium text-black/85"}`;
}

const dropdownTransition = {
  duration: 0.22,
  ease: [0.22, 1, 0.36, 1] as const,
};

const dropdownPanelVariants = {
  hidden: { opacity: 0, y: -10, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -6, scale: 0.98 },
};

function NavChevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      fill="currentColor"
      aria-hidden
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function DesktopHoverDropdown({
  label,
  ariaLabel,
  linkHref,
  active = false,
  children,
}: {
  label: React.ReactNode;
  ariaLabel: string;
  linkHref?: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpen(true);
  };

  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  return (
    <div
      className="relative flex items-center gap-0.5"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) hide();
      }}
    >
      {linkHref ? (
        <Link href={linkHref} className={getNavLinkClass(active)}>
          {label}
        </Link>
      ) : (
        <span className={`${getNavLinkClass(active)} cursor-default`}>{label}</span>
      )}
      <button
        type="button"
        className="flex items-center rounded p-0.5 transition-opacity hover:opacity-70"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <NavChevron open={open} />
      </button>
      <div className="absolute top-full left-0 z-50 pt-2">
        <AnimatePresence>
          {open ? (
            <motion.div
              variants={dropdownPanelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={dropdownTransition}
            >
              {children}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

function MobileAccordionPanel({
  open,
  children,
  className = "",
}: {
  open: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={dropdownTransition}
          className={`overflow-hidden ${className}`}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function SchoolExcursionsNavItem({
  label,
  onNavigate,
  variant = "desktop",
  expanded = false,
  onToggle,
  active = false,
}: {
  label: string;
  onNavigate?: () => void;
  variant?: "desktop" | "mobile";
  expanded?: boolean;
  onToggle?: () => void;
  active?: boolean;
}) {
  const locale = useLocale();
  const isGeorgian = locale === "ka";

  const hoverLink = (
    <Link
      href="/excursions"
      onClick={onNavigate}
      className={
        variant === "desktop"
          ? "block w-full rounded-xl border border-black/10 bg-white px-8 py-4 shadow-[0_8px_32px_rgba(15,79,79,0.12)] transition-opacity hover:opacity-90"
          : "inline-flex w-full flex-col rounded-lg px-4 py-2.5 transition-colors hover:bg-brand/5"
      }
    >
      <span className="flex w-full items-center justify-start gap-x-1.5 whitespace-nowrap font-figtree text-[15px] font-medium leading-tight md:text-[18px]">
        <span className="text-[#FFB800]">გაიცანი</span>
        <span className="text-[#FF5C33]">შენი</span>
        <span className="text-[#299784]">საქართველო</span>
      </span>
    </Link>
  );

  if (variant === "mobile") {
    if (!isGeorgian) {
      return (
        <Link
          href="/excursions"
          onClick={onNavigate}
          className="rounded-lg px-3 py-3 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
        >
          {label}
        </Link>
      );
    }

    return (
      <div>
        <div className="flex items-center rounded-lg transition-colors hover:bg-brand/5">
          <Link
            href="/excursions"
            onClick={onNavigate}
            className="flex-1 rounded-lg px-3 py-3 text-[15px] font-medium text-black"
          >
            {label}
          </Link>
          <button
            type="button"
            onClick={onToggle}
            className="rounded-lg px-3 py-3"
            aria-expanded={expanded}
            aria-label={label}
          >
            <NavChevron open={expanded} />
          </button>
        </div>
        <MobileAccordionPanel open={expanded} className="ml-3 border-l border-black/10 pl-3">
          {hoverLink}
        </MobileAccordionPanel>
      </div>
    );
  }

  if (!isGeorgian) {
    return (
      <Link href="/excursions" className={getNavLinkClass(active)}>
        {label}
      </Link>
    );
  }

  return (
    <DesktopHoverDropdown
      label={label}
      ariaLabel={label}
      linkHref="/excursions"
      active={active}
    >
      {hoverLink}
    </DesktopHoverDropdown>
  );
}

const tourDestinations = [
  { key: "batumi", href: "/tours/batumi" },
  { key: "tbilisi", href: "/tours/tbilisi" },
  { key: "kutaisi", href: "/tours/kutaisi" },
] as const;

const tourExperienceItems = tourExperienceIds.map((slug) => ({
  key: slug,
  href: `/experiences/${slug}`,
}));

const dropdownItemClass =
  "block rounded-lg px-4 py-2 text-[15px] font-medium text-black/85 transition-colors hover:bg-[#DC2626]/[0.06] hover:text-[#DC2626]";

function IconButton({
  label,
  children,
  onClick,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={` flex h-9 w-12 text-black items-center justify-center rounded-full transition-colors hover:bg-brand/10 ${className}`}
    >
      {children}
    </button>
  );
}

const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";

function subscribeToDesktopMediaQuery(onChange: () => void) {
  const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getDesktopMediaQuerySnapshot() {
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

function getDesktopMediaQueryServerSnapshot() {
  return true;
}

export default function Header() {
  const t = useTranslations("Header");
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isDesktop = useSyncExternalStore(
    subscribeToDesktopMediaQuery,
    getDesktopMediaQuerySnapshot,
    getDesktopMediaQueryServerSnapshot,
  );
  const [mobileMenuState, setMobileMenuState] = useState<{
    open: boolean;
    path: string;
  }>({ open: false, path: pathname });
  const [mobileToursOpen, setMobileToursOpen] = useState(false);
  const [mobileExperiencesOpen, setMobileExperiencesOpen] = useState(false);
  const [mobileExcursionsOpen, setMobileExcursionsOpen] = useState(false);
  const [heroHeight, setHeroHeight] = useState(0);
  const maxTopPadding = 10;

  const mobileOpen = !isDesktop && mobileMenuState.open && mobileMenuState.path === pathname;
  const effectiveHeroHeight = isHome ? heroHeight : 0;
  const closeMobileMenu = () => setMobileMenuState({ open: false, path: pathname });
  const toggleMobileMenu = () =>
    setMobileMenuState((prev) => ({
      open: !(prev.open && prev.path === pathname),
      path: pathname,
    }));

  const { scrollY } = useScroll();

  const paddingTop = useTransform(
    scrollY,
    isHome && effectiveHeroHeight > 0 ? [0, effectiveHeroHeight] : [0, 1],
    isHome && effectiveHeroHeight > 0
      ? [maxTopPadding, 0]
      : [maxTopPadding, maxTopPadding],
  );

  const strengthenEnd =
    isHome && effectiveHeroHeight > 0 ? Math.min(effectiveHeroHeight * 0.35, 120) : 60;

  const headerBackground = useTransform(
    scrollY,
    [0, strengthenEnd],
    isHome ? [0.86, 0.98] : [0.98, 0.98],
  );

  const headerBackgroundColor = useTransform(
    headerBackground,
    (opacity) => `rgba(255, 255, 255, ${opacity})`,
  );

  const headerBackdropBlur = useTransform(
    scrollY,
    [0, strengthenEnd],
    isHome ? [10, 16] : [16, 16],
  );

  const headerBackdropFilter = useTransform(
    headerBackdropBlur,
    (blur) => `blur(${blur}px)`,
  );

  const headerBoxShadow = useTransform(
    scrollY,
    [0, strengthenEnd],
    isHome
      ? [
          "0 8px 32px rgba(15, 79, 79, 0.14)",
          "0 14px 48px rgba(15, 79, 79, 0.28)",
        ]
      : [
          "0 14px 48px rgba(15, 79, 79, 0.28)",
          "0 14px 48px rgba(15, 79, 79, 0.28)",
        ],
  );

  const headerBorderColor = useTransform(
    scrollY,
    [0, strengthenEnd],
    isHome
      ? ["rgba(15, 79, 79, 0.1)", "rgba(15, 79, 79, 0.2)"]
      : ["rgba(15, 79, 79, 0.2)", "rgba(15, 79, 79, 0.2)"],
  );

  useEffect(() => {
    if (!isHome) return;

    const hero = document.getElementById("hero");
    if (!hero) return;

    const measure = () => setHeroHeight(hero.offsetHeight);
    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(hero);

    return () => resizeObserver.disconnect();
  }, [isHome, pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuState((prev) => ({ ...prev, open: false }));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const isToursActive = pathname.startsWith("/tours");
  const isExperiencesActive = pathname.startsWith("/experiences");
  const isExcursionsActive = pathname.startsWith("/excursions");
  const isPlacesActive = pathname.startsWith("/places");
  const isTransfersActive = pathname.startsWith("/transfers");
  const isAboutActive = pathname.startsWith("/about");

  return (
    <motion.header
      className={`fixed top-0 right-0 left-0 z-50 w-full px-3 sm:px-4 lg:px-5 ${isHome ? "" : "pt-[8px]"}`}
      style={isHome ? { paddingTop } : undefined}
    >
      <motion.div
        className="mx-auto w-full max-w-7xl overflow-visible rounded-full border"
        style={{
          backgroundColor: headerBackgroundColor,
          backdropFilter: headerBackdropFilter,
          WebkitBackdropFilter: headerBackdropFilter,
          boxShadow: headerBoxShadow,
          borderColor: headerBorderColor,
        }}
      >
        <div className="flex items-center justify-between gap-4 px-4 py-2 sm:px-6 sm:py-2.5 lg:px-7">
          <Link href="/" className="shrink-0">
            <Image
              src="/images/logo.png"
              alt={t("logoAlt")}
              width={220}
              height={76}
              className="h-10 w-auto object-contain sm:h-12 lg:h-14"
              preload
            />
          </Link>
          <nav
            className={`${isDesktop ? "flex" : "hidden"} shrink-0 items-center gap-4 xl:gap-6`}
            aria-label={t("mainNav")}
          >
            <DesktopHoverDropdown
              label={t("nav.tours")}
              ariaLabel={t("nav.tours")}
              linkHref="/tours"
              active={isToursActive}
            >
              <div className="min-w-[11rem] overflow-hidden rounded-xl border border-black/10 bg-white py-1.5 shadow-[0_8px_32px_rgba(15,79,79,0.12)]">
                {tourDestinations.map((item, index) => (
                  <motion.div
                    key={item.key}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      ...dropdownTransition,
                      delay: index * 0.04,
                    }}
                  >
                    <Link href={item.href} className={dropdownItemClass}>
                      {t(
                        `nav.toursDropdown.${item.key}` as
                          | "nav.toursDropdown.batumi"
                          | "nav.toursDropdown.tbilisi"
                          | "nav.toursDropdown.kutaisi",
                      )}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </DesktopHoverDropdown>

            <DesktopHoverDropdown
              label={t("nav.experiences")}
              ariaLabel={t("nav.experiences")}
              linkHref="/experiences"
              active={isExperiencesActive}
            >
              <div className="min-w-[17rem] overflow-hidden rounded-xl border border-black/10 bg-white py-1.5 shadow-[0_8px_32px_rgba(15,79,79,0.12)]">
                {tourExperienceItems.map((item, index) => (
                  <motion.div
                    key={item.key}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      ...dropdownTransition,
                      delay: index * 0.03,
                    }}
                  >
                    <Link href={item.href} className={dropdownItemClass}>
                      {t(`nav.experiencesDropdown.${item.key}`)}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </DesktopHoverDropdown>

            <SchoolExcursionsNavItem
              label={t("nav.schoolExcursions")}
              active={isExcursionsActive}
            />

            <Link href="/places" className={getNavLinkClass(isPlacesActive)}>
              {t("nav.places")}
            </Link>

            <Link href="/transfers" className={getNavLinkClass(isTransfersActive)}>
              {t("nav.transfers")}
            </Link>

            <Link href="/about" className={getNavLinkClass(isAboutActive)}>
              {t("nav.about")}
            </Link>
          </nav>
          <div className="flex items-center gap-2 sm:gap-2.5">
            {isDesktop ? (
              <>
                <Link
                  href="/#contact"
                  className="whitespace-nowrap rounded-full bg-[#DC2626] px-5 py-2 font-figtree text-[14px] font-semibold text-white transition-colors hover:bg-[#B91C1C] xl:text-[15px]"
                >
                  {t("nav.contact")}
                </Link>
              
                <LocaleSwitcher variant="header" />
              </>
            ) : null}

            {!isDesktop ? (
            <IconButton
              label={mobileOpen ? t("closeMenu") : t("openMenu")}
              onClick={toggleMobileMenu}
            >
              <svg
                viewBox="0 0 24 24"
                className=" h-[22px] w-[22px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                {mobileOpen ? (
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                ) : (
                  <>
                    <path d="M4 7h16" strokeLinecap="round" />
                    <path d="M4 12h16" strokeLinecap="round" />
                    <path d="M4 17h16" strokeLinecap="round" />
                  </>
                )}
              </svg>
            </IconButton>
            ) : null}
          </div>
        </div>
      </motion.div>

      {mobileOpen
        ? createPortal(
            <>
              <button
                type="button"
                aria-label={t("closeMenu")}
                className="fixed inset-0 z-[60] bg-brand/20 transition-opacity duration-300"
                onClick={closeMobileMenu}
              />

              <aside
                id="mobile-menu"
                className="fixed top-0 right-0 z-[70] flex h-svh w-full max-w-sm translate-x-0 flex-col bg-white shadow-[-8px_0_32px_rgba(15,79,79,0.15)] transition-transform duration-300 ease-out"
              >
                <div className="flex items-center justify-between border-b border-brand/10 px-5 py-3.5">
                  <Link href="/" onClick={closeMobileMenu}>
                    <Image
                      src="/images/logo.png"
                      alt={t("logoAlt")}
                      width={160}
                      height={56}
                      className="h-10 w-auto object-contain"
                    />
                  </Link>
                  <IconButton
                    label={t("closeMenu")}
                    onClick={closeMobileMenu}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className=" h-[22px] w-[22px]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden
                    >
                      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                    </svg>
                  </IconButton>
                </div>

                <nav
                  className="flex flex-1 flex-col gap-1 overflow-y-auto px-5 py-4"
                  aria-label={t("mainNav")}
                >
                  <div>
                    <div className="flex items-center rounded-lg transition-colors hover:bg-brand/5">
                      <Link
                        href="/tours"
                        onClick={closeMobileMenu}
                        className="flex-1 rounded-lg px-3 py-3 text-[15px] font-medium text-black"
                      >
                        {t("nav.tours")}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileToursOpen((open) => !open)}
                        className="rounded-lg px-3 py-3"
                        aria-expanded={mobileToursOpen}
                        aria-label={t("nav.tours")}
                      >
                        <NavChevron open={mobileToursOpen} />
                      </button>
                    </div>
                    <MobileAccordionPanel
                      open={mobileToursOpen}
                      className="ml-3 border-l border-black/10 pl-3"
                    >
                      <div className="flex flex-col gap-0.5">
                        {tourDestinations.map((item, index) => (
                          <motion.div
                            key={item.key}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              ...dropdownTransition,
                              delay: index * 0.05,
                            }}
                          >
                            <Link
                              href={item.href}
                              onClick={() => {
                                closeMobileMenu();
                                setMobileToursOpen(false);
                              }}
                              className="block rounded-lg px-3 py-2.5 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
                            >
                              {t(
                                `nav.toursDropdown.${item.key}` as
                                  | "nav.toursDropdown.batumi"
                                  | "nav.toursDropdown.tbilisi"
                                  | "nav.toursDropdown.kutaisi",
                              )}
                            </Link>
                          </motion.div>
                        ))}
                      </div>
                    </MobileAccordionPanel>
                  </div>

                  <div>
                    <div className="flex items-center rounded-lg transition-colors hover:bg-brand/5">
                      <Link
                        href="/experiences"
                        onClick={closeMobileMenu}
                        className="flex-1 rounded-lg px-3 py-3 text-[15px] font-medium text-black"
                      >
                        {t("nav.experiences")}
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          setMobileExperiencesOpen((open) => !open)
                        }
                        className="rounded-lg px-3 py-3"
                        aria-expanded={mobileExperiencesOpen}
                        aria-label={t("nav.experiences")}
                      >
                        <NavChevron open={mobileExperiencesOpen} />
                      </button>
                    </div>
                    <MobileAccordionPanel
                      open={mobileExperiencesOpen}
                      className="ml-3 border-l border-black/10 pl-3"
                    >
                      <div className="flex flex-col gap-0.5">
                        {tourExperienceItems.map((item, index) => (
                          <motion.div
                            key={item.key}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              ...dropdownTransition,
                              delay: index * 0.03,
                            }}
                          >
                            <Link
                              href={item.href}
                              onClick={() => {
                                closeMobileMenu();
                                setMobileExperiencesOpen(false);
                              }}
                              className="block rounded-lg px-3 py-2.5 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
                            >
                              {t(`nav.experiencesDropdown.${item.key}`)}
                            </Link>
                          </motion.div>
                        ))}
                      </div>
                    </MobileAccordionPanel>
                  </div>

                  <SchoolExcursionsNavItem
                    label={t("nav.schoolExcursions")}
                    variant="mobile"
                    expanded={mobileExcursionsOpen}
                    onToggle={() => setMobileExcursionsOpen((open) => !open)}
                    onNavigate={() => {
                      closeMobileMenu();
                      setMobileExcursionsOpen(false);
                    }}
                  />

                  <Link
                    href="/places"
                    onClick={closeMobileMenu}
                    className="rounded-lg px-3 py-3 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
                  >
                    {t("nav.places")}
                  </Link>

                  <Link
                    href="/transfers"
                    onClick={closeMobileMenu}
                    className="rounded-lg px-3 py-3 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
                  >
                    {t("nav.transfers")}
                  </Link>

                  <Link
                    href="/blog"
                    onClick={closeMobileMenu}
                    className="rounded-lg px-3 py-3 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
                  >
                    {t("nav.blog")}
                  </Link>

                  <Link
                    href="/about"
                    onClick={closeMobileMenu}
                    className="rounded-lg px-3 py-3 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
                  >
                    {t("nav.about")}
                  </Link>

                  <Link
                    href="/gallery"
                    onClick={closeMobileMenu}
                    className="rounded-lg px-3 py-3 text-[15px] font-medium text-black transition-colors hover:bg-brand/5"
                  >
                    {t("nav.gallery")}
                  </Link>

                  <div className="pt-3">
                    <Link
                      href="/#contact"
                      onClick={closeMobileMenu}
                      className="block w-full rounded-xl bg-[#DC2626] px-4 py-3 text-center text-[15px] font-semibold text-white transition-colors hover:bg-[#B91C1C]"
                    >
                      {t("nav.contact")}
                    </Link>
                  </div>
                </nav>

                <div className="border-t border-black/10 px-5 py-5">
                  <div className="flex flex-col gap-4">
                
                    <LocaleSwitcher variant="mobile" />
                    <a
                      href={`tel:${business.phone}`}
                      className="font-medium text-brand hover:underline"
                    >
                      {business.phoneDisplay}
                    </a>
                  </div>
                </div>
              </aside>
            </>,
            document.body,
          )
        : null}
    </motion.header>
  );
}
