import { revalidateSuggestions } from "@/lib/revalidate";
import { upvoteSuggestion } from "@/lib/suggestion-db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
  }

  const votes = await upvoteSuggestion(id);
  if (votes === null) {
    return NextResponse.json({ error: "Suggestion not found." }, { status: 404 });
  }

  revalidateSuggestions();
  return NextResponse.json({ ok: true, votes });
}
