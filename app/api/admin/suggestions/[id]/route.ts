import { isAdminAuthenticated } from "@/lib/admin-auth";
import { revalidateSuggestions } from "@/lib/revalidate";
import {
  deleteSuggestion,
  updateSuggestionStatus,
} from "@/lib/suggestion-db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const VALID_STATUSES = new Set(["pending", "planned", "added", "archived"]);

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;
  const status = typeof body.status === "string" ? body.status : "";

  if (!VALID_STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const updated = await updateSuggestionStatus(
    id,
    status as "pending" | "planned" | "added" | "archived",
  );
  if (!updated) {
    return NextResponse.json({ error: "Suggestion not found." }, { status: 404 });
  }

  revalidateSuggestions();
  return NextResponse.json({ ok: true, suggestion: updated });
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteSuggestion(id);
  if (!deleted) {
    return NextResponse.json({ error: "Suggestion not found." }, { status: 404 });
  }

  revalidateSuggestions();
  return NextResponse.json({ ok: true });
}
