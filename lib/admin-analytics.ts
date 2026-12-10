import { GEORGIA_IANA_TIME_ZONE } from "@/lib/georgia-time";
import { prisma } from "@/lib/prisma";

export type AnalyticsRangeDays = 7 | 30 | 90;

export type DailyVisitPoint = {
  date: string;
  visitors: number;
  pageviews: number;
};

export type DimensionStat = {
  label: string;
  visitors: number;
  pageviews: number;
};

export type VercelAnalyticsResult =
  | {
      status: "unconfigured";
      missingEnv: string[];
    }
  | {
      status: "error";
      message: string;
    }
  | {
      status: "ok";
      visitors: number;
      pageviews: number;
      daily: DailyVisitPoint[];
      topPages: DimensionStat[];
      countries: DimensionStat[];
      devices: DimensionStat[];
    };

export type BookingAnalyticsResult = {
  total: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  topPrograms: {
    itemTitle: string;
    bookingType: "tour" | "excursion";
    count: number;
  }[];
  byLocale: {
    locale: string;
    count: number;
  }[];
};

export type AdminAnalyticsPayload = {
  days: AnalyticsRangeDays;
  since: string;
  until: string;
  vercel: VercelAnalyticsResult;
  bookings: BookingAnalyticsResult;
};

export function parseAnalyticsDays(
  value: string | null | undefined,
): AnalyticsRangeDays {
  if (value === "7") return 7;
  if (value === "90") return 90;
  return 30;
}

function getGeorgiaDateBounds(days: AnalyticsRangeDays): {
  since: string;
  until: string;
  sinceDate: Date;
} {
  const until = new Intl.DateTimeFormat("en-CA", {
    timeZone: GEORGIA_IANA_TIME_ZONE,
  }).format(new Date());

  const [y, m, d] = until.split("-").map(Number);
  const startUtc = new Date(Date.UTC(y, m - 1, d - (days - 1), 0, 0, 0));
  const since = startUtc.toISOString().slice(0, 10);

  return {
    since,
    until,
    sinceDate: startUtc,
  };
}

function toNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

async function vercelQuery<T>(
  path: string,
  token: string,
  baseParams: Record<string, string>,
  extraParams: Record<string, string> = {},
): Promise<T> {
  const url = new URL(`https://api.vercel.com/v1/query/web-analytics/${path}`);
  for (const [key, val] of Object.entries({ ...baseParams, ...extraParams })) {
    if (val) url.searchParams.set(key, val);
  }

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}`;
    try {
      const json = (await response.json()) as {
        error?: { message?: string } | string;
        message?: string;
      };
      if (typeof json.error === "string") errorDetail = json.error;
      else if (json.error?.message) errorDetail = json.error.message;
      else if (json.message) errorDetail = json.message;
    } catch {
      // Ignore non-JSON error body
    }
    throw new Error(`Vercel Analytics API error: ${errorDetail}`);
  }

  return (await response.json()) as T;
}

type VisitsCountResponse = {
  data?: {
    visitors?: unknown;
    pageviews?: unknown;
  };
};

type VisitsAggregateRow = Record<string, unknown>;

type VisitsAggregateResponse = {
  data?: VisitsAggregateRow[];
};

function mapDimensionRows(
  rows: VisitsAggregateRow[] | undefined,
  field: string,
  fallback: string,
): DimensionStat[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row) => {
      const rawLabel = row[field];
      const label =
        typeof rawLabel === "string" && rawLabel.trim()
          ? rawLabel.trim()
          : fallback;
      return {
        label,
        visitors: toNumber(row.visitors),
        pageviews: toNumber(row.pageviews),
      };
    })
    .filter((item) => item.visitors > 0 || item.pageviews > 0);
}

export async function getVercelAnalytics(
  days: AnalyticsRangeDays,
): Promise<VercelAnalyticsResult> {
  const token =
    process.env.VERCEL_API_TOKEN?.trim() ||
    process.env.VERCEL_TOKEN?.trim() ||
    process.env.vercel_api_token?.trim() ||
    "";
  const projectId =
    process.env.VERCEL_PROJECT_ID?.trim() ||
    process.env.vercel_project_id?.trim() ||
    "";
  const teamId =
    process.env.VERCEL_TEAM_ID?.trim() ||
    process.env.vercel_team_id?.trim() ||
    "";

  const missingEnv: string[] = [];
  if (!token) missingEnv.push("VERCEL_API_TOKEN");
  if (!projectId) missingEnv.push("VERCEL_PROJECT_ID");

  if (missingEnv.length > 0) {
    return { status: "unconfigured", missingEnv };
  }

  const { since, until } = getGeorgiaDateBounds(days);
  const baseParams: Record<string, string> = {
    projectId,
    since,
    until,
    ...(teamId ? { teamId } : {}),
  };

  try {
    const [countRes, dailyRes, pagesRes, countriesRes, devicesRes] =
      await Promise.all([
        vercelQuery<VisitsCountResponse>("visits/count", token, baseParams),
        vercelQuery<VisitsAggregateResponse>("visits/aggregate", token, baseParams, {
          by: "day",
          limit: String(days),
        }),
        vercelQuery<VisitsAggregateResponse>("visits/aggregate", token, baseParams, {
          by: "requestPath",
          limit: "10",
        }),
        vercelQuery<VisitsAggregateResponse>("visits/aggregate", token, baseParams, {
          by: "country",
          limit: "8",
        }),
        vercelQuery<VisitsAggregateResponse>("visits/aggregate", token, baseParams, {
          by: "deviceType",
          limit: "6",
        }),
      ]);

    const daily: DailyVisitPoint[] = (dailyRes.data ?? [])
      .map((row) => {
        const rawDate = row.timestamp ?? row.day ?? row.date;
        const dateStr =
          typeof rawDate === "string" ? rawDate.slice(0, 10) : "";
        return {
          date: dateStr,
          visitors: toNumber(row.visitors),
          pageviews: toNumber(row.pageviews),
        };
      })
      .filter((point) => point.date.length === 10)
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      status: "ok",
      visitors: toNumber(countRes.data?.visitors),
      pageviews: toNumber(countRes.data?.pageviews),
      daily,
      topPages: mapDimensionRows(pagesRes.data, "requestPath", "/"),
      countries: mapDimensionRows(countriesRes.data, "country", "Unknown"),
      devices: mapDimensionRows(devicesRes.data, "deviceType", "Unknown"),
    };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "Vercel Analytics მონაცემების ჩატვირთვა ვერ მოხერხდა.",
    };
  }
}

export async function getBookingAnalytics(
  days: AnalyticsRangeDays,
): Promise<BookingAnalyticsResult> {
  const { sinceDate } = getGeorgiaDateBounds(days);

  const rows = await prisma.booking.findMany({
    where: {
      createdAt: {
        gte: sinceDate,
      },
    },
    select: {
      status: true,
      bookingType: true,
      itemTitle: true,
      locale: true,
    },
  });

  let pending = 0;
  let confirmed = 0;
  let cancelled = 0;

  const programCounts = new Map<
    string,
    { itemTitle: string; bookingType: "tour" | "excursion"; count: number }
  >();
  const localeCounts = new Map<string, number>();

  for (const row of rows) {
    if (row.status === "pending") pending += 1;
    else if (row.status === "confirmed") confirmed += 1;
    else if (row.status === "cancelled") cancelled += 1;

    const programKey = `${row.bookingType}:${row.itemTitle}`;
    const currentProgram = programCounts.get(programKey);
    if (currentProgram) {
      currentProgram.count += 1;
    } else {
      programCounts.set(programKey, {
        itemTitle: row.itemTitle,
        bookingType: row.bookingType,
        count: 1,
      });
    }

    const localeKey = row.locale ?? "unknown";
    localeCounts.set(localeKey, (localeCounts.get(localeKey) ?? 0) + 1);
  }

  const topPrograms = Array.from(programCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const byLocale = Array.from(localeCounts.entries())
    .map(([locale, count]) => ({ locale, count }))
    .sort((a, b) => b.count - a.count);

  return {
    total: rows.length,
    pending,
    confirmed,
    cancelled,
    topPrograms,
    byLocale,
  };
}

export async function getAdminAnalytics(
  days: AnalyticsRangeDays,
): Promise<AdminAnalyticsPayload> {
  const { since, until } = getGeorgiaDateBounds(days);
  const [vercel, bookings] = await Promise.all([
    getVercelAnalytics(days),
    getBookingAnalytics(days),
  ]);

  return {
    days,
    since,
    until,
    vercel,
    bookings,
  };
}
