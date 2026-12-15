import type { Viewport } from "next";

import { CompareToursProvider } from "@/components/CompareToursProvider";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import FloatingWidgets from "@/components/FloatingWidgets";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { TripBuilderProvider } from "@/components/TripBuilderProvider";
import SiteJsonLd from "@/components/seo/SiteJsonLd";
import { routing, type AppLocale } from "@/i18n/routing";
import { Afacad, Figtree, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { GEORGIA_IANA_TIME_ZONE } from "@/lib/georgia-time";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";

const figtree = Figtree({
  variable: "--font-figtree-google",
  subsets: ["latin"],
  display: "swap",
});

const afacad = Afacad({
  variable: "--font-afacad-google",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${figtree.variable} ${afacad.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-hidden bg-white text-black">
        <SiteJsonLd locale={locale as AppLocale} />
        <NextIntlClientProvider
          messages={messages}
          timeZone={GEORGIA_IANA_TIME_ZONE}
        >
          <CurrencyProvider>
            <TripBuilderProvider>
              <CompareToursProvider>
                <div className="relative flex min-h-screen flex-col bg-white">
                  <Header />
                  <div className="flex-1">{children}</div>
                  <Footer />
                  <FloatingWidgets />
                </div>
              </CompareToursProvider>
            </TripBuilderProvider>
          </CurrencyProvider>
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
