import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import { requireAdminApi } from "@/lib/auth/session";
import { createSBU, getSBUs, sbuExists } from "@/lib/db/queries/solutions";
import { createSbuSchema, formatZodError } from "@/lib/validation/solutions";

export const runtime = "nodejs";

export async function GET() {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  return NextResponse.json({ sbus: await getSBUs() });
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminApi();
  if (unauthorized) return unauthorized;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createSbuSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 },
    );
  }

  if (await sbuExists(parsed.data.slug)) {
    return NextResponse.json(
      { error: `SBU "${parsed.data.slug}" already exists` },
      { status: 409 },
    );
  }

  const sbu = await createSBU(parsed.data);

  revalidatePath("/", "layout");
  revalidatePath("/solutions");
  revalidatePath(`/solutions/${parsed.data.slug}`);

  return NextResponse.json({ sbu }, { status: 201 });
}