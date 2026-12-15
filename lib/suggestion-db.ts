import type {
  BookingType,
  Locale,
  SuggestionStatus,
} from "@/lib/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export type PublicDestinationSuggestion = {
  id: string;
  kind: "tour" | "excursion";
  region: string;
  locationName: string;
  startCity: string;
  description: string;
  authorName: string;
  mapLat: number | null;
  mapLng: number | null;
  votes: number;
  status: "pending" | "planned" | "added";
  locale: "ka" | "en" | "ru" | "zh" | null;
  createdAt: string;
};

export type AdminDestinationSuggestion = Omit<
  PublicDestinationSuggestion,
  "status"
> & {
  authorEmail: string | null;
  status: "pending" | "planned" | "added" | "archived";
};

export type CreateSuggestionInput = {
  kind: "tour" | "excursion";
  region: string;
  locationName: string;
  startCity: string;
  description: string;
  authorName: string;
  authorEmail: string | null;
  mapLat: number | null;
  mapLng: number | null;
  locale: "ka" | "en" | "ru" | "zh" | null;
};

function mapPublicSuggestion(row: {
  id: string;
  kind: BookingType;
  region: string;
  locationName: string;
  startCity: string;
  description: string;
  authorName: string;
  mapLat: number | null;
  mapLng: number | null;
  votes: number;
  status: SuggestionStatus;
  locale: Locale | null;
  createdAt: Date;
}): PublicDestinationSuggestion {
  return {
    id: row.id,
    kind: row.kind,
    region: row.region,
    locationName: row.locationName,
    startCity: row.startCity,
    description: row.description,
    authorName: row.authorName,
    mapLat: row.mapLat,
    mapLng: row.mapLng,
    votes: row.votes,
    status: row.status === "archived" ? "pending" : row.status,
    locale: row.locale,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapAdminSuggestion(row: {
  id: string;
  kind: BookingType;
  region: string;
  locationName: string;
  startCity: string;
  description: string;
  authorName: string;
  authorEmail: string | null;
  mapLat: number | null;
  mapLng: number | null;
  votes: number;
  status: SuggestionStatus;
  locale: Locale | null;
  createdAt: Date;
}): AdminDestinationSuggestion {
  return {
    id: row.id,
    kind: row.kind,
    region: row.region,
    locationName: row.locationName,
    startCity: row.startCity,
    description: row.description,
    authorName: row.authorName,
    authorEmail: row.authorEmail,
    mapLat: row.mapLat,
    mapLng: row.mapLng,
    votes: row.votes,
    status: row.status,
    locale: row.locale,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listPublicSuggestions(): Promise<
  PublicDestinationSuggestion[]
> {
  try {
    const rows = await prisma.destinationSuggestion.findMany({
      where: {
        status: { in: ["pending", "planned", "added"] },
      },
      orderBy: [{ votes: "desc" }, { createdAt: "desc" }],
      take: 50,
    });
    return rows.map(mapPublicSuggestion);
  } catch (error) {
    console.error("Failed to list public suggestions:", error);
    return [];
  }
}

export async function listAdminSuggestions(): Promise<
  AdminDestinationSuggestion[]
> {
  const rows = await prisma.destinationSuggestion.findMany({
    orderBy: [{ createdAt: "desc" }],
    take: 200,
  });
  return rows.map(mapAdminSuggestion);
}

export async function createSuggestion(
  input: CreateSuggestionInput,
): Promise<PublicDestinationSuggestion> {
  const created = await prisma.destinationSuggestion.create({
    data: {
      kind: input.kind,
      region: input.region,
      locationName: input.locationName,
      startCity: input.startCity,
      description: input.description,
      authorName: input.authorName,
      authorEmail: input.authorEmail,
      mapLat: input.mapLat,
      mapLng: input.mapLng,
      locale: input.locale,
    },
  });
  return mapPublicSuggestion(created);
}

export async function upvoteSuggestion(id: string): Promise<number | null> {
  try {
    const updated = await prisma.destinationSuggestion.update({
      where: { id },
      data: { votes: { increment: 1 } },
      select: { votes: true },
    });
    return updated.votes;
  } catch {
    return null;
  }
}

export async function updateSuggestionStatus(
  id: string,
  status: SuggestionStatus,
): Promise<AdminDestinationSuggestion | null> {
  try {
    const updated = await prisma.destinationSuggestion.update({
      where: { id },
      data: { status },
    });
    return mapAdminSuggestion(updated);
  } catch {
    return null;
  }
}

export async function deleteSuggestion(id: string): Promise<boolean> {
  try {
    await prisma.destinationSuggestion.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}
