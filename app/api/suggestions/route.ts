import { revalidateSuggestions } from "@/lib/revalidate";
import { business, siteName } from "@/lib/site";
import {
  createSuggestion,
  listPublicSuggestions,
} from "@/lib/suggestion-db";
import { NextResponse } from "next/server";
import { Resend } from "resend";

export const dynamic = "force-dynamic";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_START_CITIES = new Set(["batumi", "kutaisi", "tbilisi", "any"]);
const VALID_LOCALES = new Set(["ka", "en", "ru", "zh"]);

function trimField(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function parseOptionalCoord(
  value: unknown,
  min: number,
  max: number,
): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value < min || value > max) return null;
  return Number(value.toFixed(5));
}

export async function GET() {
  const suggestions = await listPublicSuggestions();
  return NextResponse.json({ suggestions });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const kind = body.kind === "excursion" ? "excursion" : body.kind === "tour" ? "tour" : null;
    const region = trimField(body.region, 60) || "other";
    const locationName = trimField(body.locationName, 140);
    const startCityRaw = trimField(body.startCity, 20);
    const startCity = VALID_START_CITIES.has(startCityRaw) ? startCityRaw : "any";
    const description = trimField(body.description, 1500);
    const authorName = trimField(body.authorName, 100);
    const authorEmailRaw = trimField(body.authorEmail, 254);
    const authorEmail =
      authorEmailRaw && EMAIL_PATTERN.test(authorEmailRaw)
        ? authorEmailRaw
        : null;
    const localeRaw = trimField(body.locale, 2);
    const locale = VALID_LOCALES.has(localeRaw)
      ? (localeRaw as "ka" | "en" | "ru" | "zh")
      : null;

    const mapLat = parseOptionalCoord(body.mapLat, 40.5, 44.2);
    const mapLng = parseOptionalCoord(body.mapLng, 39.5, 47.2);
    const hasValidPin = mapLat !== null && mapLng !== null;

    if (!kind || !locationName || !description || !authorName) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 },
      );
    }

    if (authorEmailRaw && !authorEmail) {
      return NextResponse.json(
        { error: "Invalid email format." },
        { status: 400 },
      );
    }

    const suggestion = await createSuggestion({
      kind,
      region,
      locationName,
      startCity,
      description,
      authorName,
      authorEmail,
      mapLat: hasValidPin ? mapLat : null,
      mapLng: hasValidPin ? mapLng : null,
      locale,
    });

    revalidateSuggestions();

    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (apiKey) {
      try {
        const resend = new Resend(apiKey);
        const from =
          process.env.RESEND_FROM_EMAIL?.trim() ||
          `${siteName} <onboarding@resend.dev>`;
        const to = process.env.CONTACT_TO_EMAIL?.trim() || business.email;

        await resend.emails.send({
          from,
          to,
          ...(authorEmail ? { replyTo: authorEmail } : {}),
          subject: `New ${kind} suggestion: ${locationName}`,
          text: [
            `Type: ${kind}`,
            `Place: ${locationName}`,
            `Region: ${region}`,
            `Departure city: ${startCity}`,
            `Suggested by: ${authorName}${authorEmail ? ` (${authorEmail})` : ""}`,
            hasValidPin ? `Map coordinates: ${mapLat}, ${mapLng}` : "",
            "",
            description,
          ]
            .filter(Boolean)
            .join("\n"),
        });
      } catch (emailErr) {
        console.error("Suggestion notification email error:", emailErr);
      }
    }

    return NextResponse.json({ ok: true, suggestion }, { status: 201 });
  } catch (error) {
    console.error("Create suggestion error:", error);
    return NextResponse.json(
      { error: "Failed to save suggestion." },
      { status: 500 },
    );
  }
}
