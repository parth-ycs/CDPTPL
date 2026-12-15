import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/session";
import { deleteEnquiry, updateEnquiry } from "@/lib/db/queries/enquiries";
import {
  formatZodError,
  updateEnquirySchema,
} from "@/lib/validation/enquiries";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  const parsed = updateEnquirySchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 },
    );
  }

  const enquiry = await updateEnquiry(id, parsed.data);
  if (!enquiry) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }
  return NextResponse.json({ enquiry });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  if (!(await deleteEnquiry(id))) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}