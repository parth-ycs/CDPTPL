import BlogForm from "@/components/admin/blog/BlogForm";

export default function NewBlogPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New blog</h1>
      <BlogForm mode="create" />
    </div>
  );
}