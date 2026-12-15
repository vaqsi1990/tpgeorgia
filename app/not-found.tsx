import Link from "next/link";
import type { Metadata } from "next";
import { siteName } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: `404 — Page Not Found | ${siteName}`,
  robots: { index: false, follow: false },
};

export default function RootNotFound() {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full items-center justify-center bg-white px-4 py-20 text-black">
        <main className="mx-auto max-w-lg text-center">
          <p className="text-6xl font-semibold text-[#DC2626]">404</p>
          <h1 className="mt-3 text-3xl font-semibold text-black">
            Page Not Found
          </h1>
          <p className="mt-4 text-base text-black/75">
            The requested page could not be found. Choose your preferred language below.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/ka"
              className="rounded-xl border border-[#991B1B] bg-[#DC2626] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#B91C1C]"
            >
              ქართული
            </Link>
            <Link
              href="/en"
              className="rounded-xl border border-black/15 bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-black/5"
            >
              English
            </Link>
            <Link
              href="/ru"
              className="rounded-xl border border-black/15 bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-black/5"
            >
              Русский
            </Link>
            <Link
              href="/zh"
              className="rounded-xl border border-black/15 bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-black/5"
            >
              中文
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
