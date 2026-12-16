import { Suspense } from "react";
import Image from "next/image";

import Navbar from "@/components/navbar";
import Footer from "@/components/footer";

import BlogHeader from "@/components/blogs/sections/BlogHeader";
import BlogActions from "@/components/blogs/sections/BlogActions";
import BlogMarkdown from "@/components/blogs/sections/BlogMarkdown";
import BlogComments from "@/components/blogs/sections/BlogComments";
import RelatedBlogs from "@/components/blogs/sections/RelatedBlogs";

import { blogsPageData } from "@/data/blogs";
import { getBlogComments, type Blog as BlogType } from "@/lib/db/queries/blogs";

interface BlogProps {
  blog: BlogType;
}

function CommentsSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse space-y-4 border-t border-line pt-10">
      <div className="h-6 w-40 rounded bg-pale" />
      <div className="h-24 w-full rounded-lg bg-pale" />
    </div>
  );
}

async function BlogCommentsLoader({
  blogId,
  heading,
  placeholder,
}: {
  blogId: string;
  heading: string;
  placeholder: string;
}) {
  const comments = await getBlogComments(blogId);

  return (
    <BlogComments
      blogId={blogId}
      initialComments={comments}
      heading={heading}
      placeholder={placeholder}
    />
  );
}

export default function Blog({ blog }: BlogProps) {
  const { detail } = blogsPageData;

  return (
    <main className="bg-white text-ink">
      <Navbar />

      <article className="pb-20 pt-[88px] md:pb-24">
        <div className="mx-auto max-w-[780px] px-6 pt-12 md:pt-16 lg:px-8">
          <BlogHeader blog={blog} />

          <BlogActions
            blogId={blog.id}
            title={blog.title}
            likes={blog.likes}
            commentCount={blog.commentCount}
            menuDirection="down"
          />

          <figure className="my-10">
            <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-pale">
              <Image
                src={blog.image}
                alt={blog.imageAlt}
                fill
                priority
                sizes="(max-width: 780px) 100vw, 780px"
                className="object-cover"
              />
            </div>
          </figure>

          <BlogMarkdown content={blog.content} />

          <div className="mb-14 mt-12">
            <BlogActions
              blogId={blog.id}
              title={blog.title}
              likes={blog.likes}
              commentCount={blog.commentCount}
              menuDirection="up"
            />
          </div>

          <Suspense fallback={<CommentsSkeleton />}>
            <BlogCommentsLoader
              blogId={blog.id}
              heading={detail.commentsHeading}
              placeholder={detail.commentPlaceholder}
            />
          </Suspense>
        </div>
      </article>

      <Suspense fallback={null}>
        <RelatedBlogs blog={blog} />
      </Suspense>

      <Footer />
    </main>
  );
}