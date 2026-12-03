import { PageTitle } from "@/components/admin/PageTitle";
import { BlogPostEditor } from "@/components/admin/BlogPostEditor";

export const metadata = { title: "New Blog Post" };

export default function NewBlogPostPage() {
  return (
    <>
      <PageTitle title="New Blog Post" description="Write and publish a new blog post with rich content, cover image and tags." />
      <BlogPostEditor post={null} />
    </>
  );
}
