import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/session";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, _context: Context) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  return NextResponse.json(
    { error: "Careers admin API is not implemented yet" },
    { status: 501 },
  );
}

export async function PATCH(_request: Request, _context: Context) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  return NextResponse.json(
    { error: "Careers admin API is not implemented yet" },
    { status: 501 },
  );
}

export async function DELETE(_request: Request, _context: Context) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  return NextResponse.json(
    { error: "Careers admin API is not implemented yet" },
    { status: 501 },
  );
}
