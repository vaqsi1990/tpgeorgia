import type { Metadata } from "next";
import { ourFileRouter } from "@/app/api/uploadthing/core";
import { Afacad, Figtree, Geist, Geist_Mono } from "next/font/google";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { NextIntlClientProvider } from "next-intl";
import { extractRouterConfig } from "uploadthing/server";
import { GEORGIA_IANA_TIME_ZONE } from "@/lib/georgia-time";
import kaMessages from "@/messages/ka.json";
import "./uploadthing.css";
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

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ka"
      className={`${figtree.variable} ${afacad.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-black">
        <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />
        <NextIntlClientProvider
          locale="ka"
          messages={kaMessages}
          timeZone={GEORGIA_IANA_TIME_ZONE}
        >
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
