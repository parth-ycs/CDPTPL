import Blogs from "@/components/blogs/blogs";
import {
  getBlogCategories,
  getBlogs,
  getTrendingBlogs,
} from "@/lib/db/queries/blogs";

export const dynamic = "force-dynamic";

export default async function BlogsPage() {
  return (
    <Blogs
      blogs={await getBlogs()}
      categories={await getBlogCategories()}
      trending={await getTrendingBlogs(3)}
    />
  );
}