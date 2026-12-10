import {
  getAdminAnalytics,
  parseAnalyticsDays,
} from "@/lib/admin-analytics";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const days = parseAnalyticsDays(searchParams.get("days"));
    const data = await getAdminAnalytics(days);
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "ანალიტიკის ჩატვირთვა ვერ მოხერხდა.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
