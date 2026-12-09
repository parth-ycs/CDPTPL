import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function GET() {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  return NextResponse.json(
    { error: "Careers admin API is not implemented yet", careers: [] },
    { status: 501 },
  );
}

export async function POST() {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  return NextResponse.json(
    { error: "Careers admin API is not implemented yet" },
    { status: 501 },
  );
}
