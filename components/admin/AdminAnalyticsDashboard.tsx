"use client";

import { useAdminToast } from "@/components/admin/AdminToast";
import type {
  AdminAnalyticsPayload,
  AnalyticsRangeDays,
  DimensionStat,
} from "@/lib/admin-analytics";
import {
  BarChart3,
  ExternalLink,
  Eye,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-react";
import { useState } from "react";

const rangeOptions: { days: AnalyticsRangeDays; label: string }[] = [
  { days: 7, label: "7 დღე" },
  { days: 30, label: "30 დღე" },
  { days: 90, label: "90 დღე" },
];

const localeNames: Record<string, string> = {
  ka: "ქართული",
  en: "English",
  ru: "Русский",
  zh: "中文",
  unknown: "უცნობი",
};

function formatShortDay(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}.${parts[1]}`;
}

function DimensionCard({
  title,
  items,
  emptyLabel,
}: {
  title: string;
  items: DimensionStat[];
  emptyLabel: string;
}) {
  const maxVisitors = Math.max(1, ...items.map((item) => item.visitors));

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5">
      <h3 className="font-afacad text-xl font-semibold text-black">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-4 text-[14px] text-black/55">{emptyLabel}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => {
            const widthPct = Math.max(
              4,
              Math.round((item.visitors / maxVisitors) * 100),
            );
            return (
              <li key={item.label} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-[14px]">
                  <span className="min-w-0 truncate font-medium text-black">
                    {item.label}
                  </span>
                  <span className="shrink-0 text-black/65">
                    {item.visitors.toLocaleString()} ვიზიტორი ·{" "}
                    {item.pageviews.toLocaleString()} ნახვა
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.06]">
                  <div
                    className="h-full rounded-full bg-[#DC2626]"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function AdminAnalyticsDashboard({
  initialData,
}: {
  initialData: AdminAnalyticsPayload;
}) {
  const { toast } = useAdminToast();
  const [data, setData] = useState<AdminAnalyticsPayload>(initialData);
  const [days, setDays] = useState<AnalyticsRangeDays>(initialData.days);
  const [loading, setLoading] = useState(false);
  const [chartMetric, setChartMetric] = useState<"visitors" | "pageviews">(
    "visitors",
  );

  async function loadRange(nextDays: AnalyticsRangeDays) {
    setDays(nextDays);
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/analytics?days=${nextDays}`, {
        cache: "no-store",
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.error ?? "ანალიტიკის განახლება ვერ მოხერხდა.");
      }
      setData(json as AdminAnalyticsPayload);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ანალიტიკის განახლება ვერ მოხერხდა.",
      );
    } finally {
      setLoading(false);
    }
  }

  const { vercel, bookings } = data;
  const pagesPerVisitor =
    vercel.status === "ok" && vercel.visitors > 0
      ? (vercel.pageviews / vercel.visitors).toFixed(1)
      : null;

  const conversionRate =
    vercel.status === "ok" && vercel.visitors > 0
      ? `${((bookings.total / vercel.visitors) * 100).toFixed(2)}%`
      : bookings.total > 0
        ? `${Math.round((bookings.confirmed / bookings.total) * 100)}%`
        : "0%";

  const conversionLabel =
    vercel.status === "ok" && vercel.visitors > 0
      ? "კონვერსია (ჯავშნები / ვიზიტორები)"
      : "დადასტურების მაჩვენებელი";

  const maxDailyValue =
    vercel.status === "ok"
      ? Math.max(
          1,
          ...vercel.daily.map((d) =>
            chartMetric === "visitors" ? d.visitors : d.pageviews,
          ),
        )
      : 1;

  const maxProgramCount = Math.max(
    1,
    ...bookings.topPrograms.map((p) => p.count),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {rangeOptions.map((option) => {
            const active = days === option.days;
            return (
              <button
                key={option.days}
                type="button"
                disabled={loading}
                onClick={() => loadRange(option.days)}
                className={`rounded-xl px-4 py-2 text-[14px] font-semibold transition-colors disabled:opacity-60 md:text-[15px] ${
                  active
                    ? "bg-[#DC2626] text-white"
                    : "border border-black/10 bg-white text-black hover:bg-black/5"
                }`}
              >
                {option.label}
              </button>
            );
          })}
          <span className="ml-1 text-[13px] text-black/55 md:text-[14px]">
            {data.since} - {data.until}
          </span>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => loadRange(days)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-black/15 bg-white px-4 py-2 text-[14px] font-medium text-black transition-colors hover:bg-black/5 disabled:opacity-60 md:text-[15px]"
        >
          <RefreshCw
            className={`size-4 ${loading ? "animate-spin" : ""}`}
            aria-hidden
          />
          {loading ? "იტვირთება..." : "განახლება"}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-black/10 bg-white p-5">
          <div className="flex items-center justify-between text-black/60">
            <span className="text-[14px] font-semibold uppercase tracking-wide">
              ვიზიტორები
            </span>
            <Users className="size-5 text-[#DC2626]" aria-hidden />
          </div>
          <p className="font-afacad mt-2 text-3xl font-semibold text-black">
            {vercel.status === "ok" ? vercel.visitors.toLocaleString() : "-"}
          </p>
          <p className="mt-1 text-[13px] text-black/60">
            {vercel.status === "ok"
              ? `ბოლო ${days} დღის უნიკალური ვიზიტორები`
              : "Vercel API კავშირის მოლოდინში"}
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5">
          <div className="flex items-center justify-between text-black/60">
            <span className="text-[14px] font-semibold uppercase tracking-wide">
              გვერდის ნახვები
            </span>
            <Eye className="size-5 text-[#DC2626]" aria-hidden />
          </div>
          <p className="font-afacad mt-2 text-3xl font-semibold text-black">
            {vercel.status === "ok" ? vercel.pageviews.toLocaleString() : "-"}
          </p>
          <p className="mt-1 text-[13px] text-black/60">
            {pagesPerVisitor
              ? `საშუალოდ ${pagesPerVisitor} გვერდი ვიზიტორზე`
              : `ბოლო ${days} დღის ნახვები`}
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5">
          <div className="flex items-center justify-between text-black/60">
            <span className="text-[14px] font-semibold uppercase tracking-wide">
              ჯავშნები
            </span>
            <BarChart3 className="size-5 text-[#0f4f4f]" aria-hidden />
          </div>
          <p className="font-afacad mt-2 text-3xl font-semibold text-black">
            {bookings.total.toLocaleString()}
          </p>
          <p className="mt-1 text-[13px] text-black/65">
            {bookings.confirmed} დადასტურებული · {bookings.pending} მოლოდინში
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-5">
          <div className="flex items-center justify-between text-black/60">
            <span className="text-[14px] font-semibold uppercase tracking-wide">
              კონვერსია
            </span>
            <TrendingUp className="size-5 text-green-700" aria-hidden />
          </div>
          <p className="font-afacad mt-2 text-3xl font-semibold text-black">
            {conversionRate}
          </p>
          <p className="mt-1 text-[13px] text-black/60">{conversionLabel}</p>
        </div>
      </div>

      {vercel.status === "unconfigured" ? (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3">
              <h2 className="font-afacad text-2xl font-semibold text-black">
                Vercel Web Analytics ჩართულია - დააკავშირეთ API აქ სანახავად
              </h2>
              <p className="max-w-2xl text-[15px] leading-relaxed text-black/80">
                საიტზე უკვე დამატებულია{" "}
                <code className="rounded bg-black/8 px-1.5 py-0.5 text-[13px]">
                  &lt;Analytics /&gt;
                </code>{" "}
                და ვიზიტორების ათვლა იმუშავებს Vercel-ზე დეპლოის შემდეგ. იმისთვის,
                რომ ვიზიტორების რიცხვები პირდაპირ ამ გვერდზე გამოჩნდეს, დაამატეთ
                შემდეგი გარემოს ცვლადები (Environment Variables):
              </p>
              <div className="flex flex-wrap gap-2">
                {vercel.missingEnv.map((envName) => (
                  <code
                    key={envName}
                    className="rounded-lg border border-amber-300 bg-white px-3 py-1 font-mono text-[13px] font-semibold text-black"
                  >
                    {envName}
                  </code>
                ))}
                <code className="rounded-lg border border-black/10 bg-white px-3 py-1 font-mono text-[13px] text-black/70">
                  VERCEL_TEAM_ID (თუ Team-ზეა)
                </code>
              </div>
              <ol className="list-inside list-decimal space-y-1 text-[14px] text-black/75">
                <li>
                  Vercel-ში გახსენით{" "}
                  <strong>Account Settings → Tokens</strong> და შექმენით ტოკენი (
                  <code className="text-[13px]">VERCEL_API_TOKEN</code>).
                </li>
                <li>
                  პროექტის{" "}
                  <strong>Settings → General</strong>-დან აიღეთ{" "}
                  <strong>Project ID</strong> (
                  <code className="text-[13px]">VERCEL_PROJECT_ID</code>).
                </li>
                <li>
                  დაამატეთ ორივე ცვლადი Vercel-ის Environment Variables-ში (და
                  ლოკალურ <code className="text-[13px]">.env</code>-ში).
                </li>
              </ol>
            </div>

            <a
              href="https://vercel.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#DC2626] px-5 py-2.5 text-[15px] font-medium text-white transition-opacity hover:opacity-90"
            >
              Vercel Dashboard-ის გახსნა
              <ExternalLink className="size-4" aria-hidden />
            </a>
          </div>
        </section>
      ) : vercel.status === "error" ? (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-afacad text-xl font-semibold text-red-900">
                Vercel Analytics-ის ჩატვირთვა ვერ მოხერხდა
              </h2>
              <p className="mt-1 text-[14px] text-red-800">{vercel.message}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => loadRange(days)}
                className="rounded-xl bg-[#DC2626] px-4 py-2 text-[14px] font-medium text-white hover:opacity-90"
              >
                თავიდან ცდა
              </button>
              <a
                href="https://vercel.com/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-black/15 bg-white px-4 py-2 text-[14px] font-medium text-black hover:bg-black/5"
              >
                Vercel Dashboard
                <ExternalLink className="size-4" aria-hidden />
              </a>
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-afacad text-2xl font-semibold text-black">
                  დღიური ტრაფიკი
                </h2>
                <p className="text-[14px] text-black/60">
                  {vercel.daily.length} დღის მონაცემი ({data.since} -{" "}
                  {data.until})
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setChartMetric("visitors")}
                  className={`rounded-xl px-3.5 py-1.5 text-[14px] font-medium transition-colors ${
                    chartMetric === "visitors"
                      ? "bg-[#DC2626] text-white"
                      : "border border-black/15 bg-white text-black hover:bg-black/5"
                  }`}
                >
                  ვიზიტორები
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric("pageviews")}
                  className={`rounded-xl px-3.5 py-1.5 text-[14px] font-medium transition-colors ${
                    chartMetric === "pageviews"
                      ? "bg-[#DC2626] text-white"
                      : "border border-black/15 bg-white text-black hover:bg-black/5"
                  }`}
                >
                  ნახვები
                </button>
              </div>
            </div>

            {vercel.daily.length === 0 ? (
              <p className="py-10 text-center text-[15px] text-black/55">
                ამ პერიოდში ვიზიტების მონაცემი ჯერ არ არის.
              </p>
            ) : (
              <div className="mt-6">
                <div className="flex h-52 items-end gap-1.5 overflow-x-auto pb-2">
                  {vercel.daily.map((point) => {
                    const value =
                      chartMetric === "visitors"
                        ? point.visitors
                        : point.pageviews;
                    const heightPct = Math.max(
                      4,
                      Math.round((value / maxDailyValue) * 100),
                    );
                    const labelEvery =
                      vercel.daily.length > 35
                        ? 7
                        : vercel.daily.length > 14
                          ? 3
                          : 1;
                    const idx = vercel.daily.indexOf(point);
                    const showLabel =
                      idx % labelEvery === 0 ||
                      idx === vercel.daily.length - 1;

                    return (
                      <div
                        key={point.date}
                        title={`${point.date}: ${point.visitors} ვიზიტორი, ${point.pageviews} ნახვა`}
                        className="group flex h-full min-w-[14px] flex-1 flex-col items-center justify-end gap-1.5"
                      >
                        <div className="flex w-full flex-1 items-end">
                          <div
                            className="w-full rounded-t-md bg-[#DC2626]/85 transition-colors group-hover:bg-[#DC2626]"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="h-4 text-[11px] text-black/55">
                          {showLabel ? formatShortDay(point.date) : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          <DimensionCard
            title="ყველაზე ნახვადი გვერდები"
            items={vercel.topPages}
            emptyLabel="გვერდების მონაცემი ჯერ არ არის."
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <DimensionCard
              title="ქვეყნები"
              items={vercel.countries}
              emptyLabel="ქვეყნების მონაცემი ჯერ არ არის."
            />
            <DimensionCard
              title="მოწყობილობები"
              items={vercel.devices}
              emptyLabel="მოწყობილობების მონაცემი ჯერ არ არის."
            />
          </div>
        </>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-black/10 bg-white p-5">
          <h2 className="font-afacad text-xl font-semibold text-black">
            ყველაზე მოთხოვნადი პროგრამები ({days} დღე)
          </h2>
          {bookings.topPrograms.length === 0 ? (
            <p className="mt-4 text-[14px] text-black/55">
              ამ პერიოდში ჯავშნები ჯერ არ არის.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {bookings.topPrograms.map((program) => {
                const widthPct = Math.max(
                  6,
                  Math.round((program.count / maxProgramCount) * 100),
                );
                return (
                  <li
                    key={`${program.bookingType}:${program.itemTitle}`}
                    className="space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[14px]">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 rounded-full bg-[#DC2626]/10 px-2 py-0.5 text-[11px] font-semibold text-[#DC2626]">
                          {program.bookingType === "tour"
                            ? "ტური"
                            : "ექსკურსია"}
                        </span>
                        <span className="truncate font-medium text-black">
                          {program.itemTitle}
                        </span>
                      </div>
                      <span className="shrink-0 font-semibold text-black/75">
                        {program.count} ჯავშანი
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.06]">
                      <div
                        className="h-full rounded-full bg-[#0f4f4f]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-black/10 bg-white p-5">
          <h2 className="font-afacad text-xl font-semibold text-black">
            ჯავშნები ენების მიხედვით ({days} დღე)
          </h2>
          {bookings.byLocale.length === 0 ? (
            <p className="mt-4 text-[14px] text-black/55">
              ამ პერიოდში ჯავშნები ჯერ არ არის.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {bookings.byLocale.map((entry) => {
                const pct =
                  bookings.total > 0
                    ? Math.round((entry.count / bookings.total) * 100)
                    : 0;
                return (
                  <li key={entry.locale} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[14px]">
                      <span className="font-medium text-black">
                        {localeNames[entry.locale] ?? entry.locale}
                      </span>
                      <span className="text-black/70">
                        {entry.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.06]">
                      <div
                        className="h-full rounded-full bg-[#DC2626]"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
