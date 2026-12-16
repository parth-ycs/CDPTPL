import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { hasVisitorLiked, toggleBlogLike } from "@/lib/db/queries/blogs";
import { attachVisitorCookie, getVisitorIdentity } from "@/lib/blog-visitor";

export const runtime = "nodejs";

const schema = z.object({ liked: z.boolean() });

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { fingerprints, newCookieId } = await getVisitorIdentity();
  const liked = await hasVisitorLiked(id, fingerprints);

  const res = NextResponse.json({ liked });
  attachVisitorCookie(res, newCookieId);
  return res;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { id } = await params;
  const { fingerprints, primaryFingerprint, newCookieId } =
    await getVisitorIdentity();

  const result = await toggleBlogLike(
    id,
    fingerprints,
    primaryFingerprint,
    parsed.data.liked,
  );

  if (!result) {
    return NextResponse.json({ error: "Blog not found" }, { status: 404 });
  }

  revalidatePath("/blogs");
  revalidatePath(`/blogs/${id}`);

  const res = NextResponse.json(result);
  attachVisitorCookie(res, newCookieId);
  return res;
}