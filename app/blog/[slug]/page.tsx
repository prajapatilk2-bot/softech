import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Calendar, User, Tag, ArrowLeft } from "lucide-react";
import { getSiteSettings, getNavPages, getActiveServices, getActiveSocialLinks } from "@/lib/data";
import { createPublicClient } from "@/lib/supabase/public";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import type { BlogPost } from "@/types/database";

export const revalidate = 60;

async function getPost(slug: string): Promise<BlogPost | null> {
  const supabase = createPublicClient();
  const { data } = await (supabase.from("blog_posts") as any)
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return data ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: post.meta_title ?? post.title,
    description: post.meta_description ?? post.excerpt,
    openGraph: post.cover_image_url ? { images: [post.cover_image_url] } : undefined,
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const [post, settings, navPages, services, socialLinks] = await Promise.all([
    getPost(slug),
    getSiteSettings(),
    getNavPages(),
    getActiveServices(),
    getActiveSocialLinks(),
  ]);

  if (!post) notFound();

  const headerPages = navPages.filter((p) => p.show_in_header);
  const footerPages = navPages.filter((p) => p.show_in_footer);
  const headerHeight = parseInt(settings.header_height ?? "64", 10) || 64;
  const logoHeight = parseInt(settings.logo_height ?? "32", 10) || 32;
  const date = post.published_at ?? post.created_at;

  return (
    <>
      <Header companyName={settings.company_name ?? ""} logoUrl={settings.logo_url} navPages={headerPages} headerHeight={headerHeight} logoHeight={logoHeight} />
      <main className="min-h-screen bg-background text-foreground" style={{ paddingTop: `${headerHeight}px` }}>
        {/* Cover */}
        {post.cover_image_url && (
          <div className="relative h-72 w-full overflow-hidden sm:h-96">
            <Image src={post.cover_image_url} alt={post.title} fill className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/90" />
          </div>
        )}

        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
          {/* Back link */}
          <Link href="/blog" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors">
            <ArrowLeft className="size-3.5" /> Back to Blog
          </Link>

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {post.tags.map((t) => (
                <span key={t} className="flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs text-primary">
                  <Tag className="size-2.5" /> {t}
                </span>
              ))}
            </div>
          )}

          <h1 className="mb-4 text-4xl font-bold tracking-tight lg:text-5xl">{post.title}</h1>
          {post.excerpt && <p className="mb-6 text-lg text-muted">{post.excerpt}</p>}

          <div className="mb-10 flex items-center gap-5 border-b border-border pb-6 text-sm text-muted">
            {post.author && <span className="flex items-center gap-1.5"><User className="size-4" /> {post.author}</span>}
            {date && (
              <span className="flex items-center gap-1.5">
                <Calendar className="size-4" />
                {new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </span>
            )}
          </div>

          {post.content ? (
            <div
              className="prose prose-lg dark:prose-invert max-w-none
                prose-headings:font-bold prose-headings:tracking-tight
                prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                prose-img:rounded-xl prose-img:shadow-md
                prose-blockquote:border-primary prose-blockquote:text-muted"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          ) : (
            <p className="text-muted">This post has no content yet.</p>
          )}
        </div>
      </main>
      <Footer s={settings} services={services} socialLinks={socialLinks} footerPages={footerPages} />
    </>
  );
}
