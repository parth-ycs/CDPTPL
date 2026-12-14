import { notFound } from "next/navigation";
import BlogForm from "@/components/admin/blog/BlogForm";
import { getBlogById } from "@/lib/db/queries/blogs";

export const dynamic = "force-dynamic";

export default async function EditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const blog = await getBlogById(id);
  if (!blog) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit blog</h1>
      <BlogForm mode="edit" blog={blog} />
    </div>
  );
}