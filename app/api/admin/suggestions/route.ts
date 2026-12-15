import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listAdminSuggestions } from "@/lib/suggestion-db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const suggestions = await listAdminSuggestions();
  return NextResponse.json({ suggestions });
}
