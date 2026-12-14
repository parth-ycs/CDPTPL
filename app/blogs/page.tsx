import Blogs from "@/components/blogs/blogs";
import { getBlogs, getTrendingBlogs } from "@/lib/db/queries/blogs";

export const dynamic = "force-dynamic";

export default async function BlogsPage() {
  const [blogs, trending] = await Promise.all([
    getBlogs(),
    getTrendingBlogs(),
  ]);

  return <Blogs blogs={blogs} trending={trending} />;
}