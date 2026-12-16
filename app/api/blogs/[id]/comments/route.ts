import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createBlogComment, getBlogComments } from "@/lib/db/queries/blogs";

export const runtime = "nodejs";

const createCommentSchema = z.object({
  author: z.string().trim().min(1, "Name is required").max(60),
  text: z.string().trim().min(1, "Comment cannot be empty").max(2000),
  parentId: z.string().trim().min(1).optional().nullable(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const comments = await getBlogComments(id);
  return NextResponse.json({ comments });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const parsed = createCommentSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid comment" },
      { status: 400 },
    );
  }

  const { id } = await params;
  const comment = await createBlogComment({
    blogId: id,
    author: parsed.data.author,
    text: parsed.data.text,
    parentId: parsed.data.parentId ?? null,
  });

  if (!comment) {
    return NextResponse.json(
      { error: "Blog or parent comment not found" },
      { status: 404 },
    );
  }

  revalidatePath("/blogs");
  revalidatePath(`/blogs/${id}`);

  return NextResponse.json({ comment }, { status: 201 });
}