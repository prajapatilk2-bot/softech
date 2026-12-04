import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Calendar, User, Tag } from "lucide-react";
import { getSiteSettings, getNavPages, getActiveServices, getActiveSocialLinks } from "@/lib/data";
import { createPublicClient } from "@/lib/supabase/public";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import type { BlogPost } from "@/types/database";

export const revalidate = 60;
export const metadata: Metadata = { title: "Blog" };

export default async function BlogListPage() {
  const supabase = createPublicClient();

  const [settings, navPages, services, socialLinks, postsResult] = await Promise.all([
    getSiteSettings(),
    getNavPages(),
    getActiveServices(),
    getActiveSocialLinks(),
    (supabase.from("blog_posts") as any)
      .select("id,title,slug,excerpt,cover_image_url,author,tags,published_at,created_at")
      .eq("published", true)
      .order("published_at", { ascending: false }),
  ]);

  const postsRaw = postsResult.data as BlogPost[] | null;
  const headerPages = navPages.filter((p) => p.show_in_header);
  const footerPages = navPages.filter((p) => p.show_in_footer);
  const headerHeight = parseInt(settings.header_height ?? "64", 10) || 64;
  const logoHeight = parseInt(settings.logo_height ?? "32", 10) || 32;

  return (
    <>
      <Header companyName={settings.company_name ?? ""} logoUrl={settings.logo_url} navPages={headerPages} headerHeight={headerHeight} logoHeight={logoHeight} />
      <main className="min-h-screen bg-background text-foreground" style={{ paddingTop: `${headerHeight + 32}px` }}>
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h1 className="mb-2 text-4xl font-bold tracking-tight">Blog</h1>
          <p className="mb-12 text-muted">Insights, updates and stories from our team.</p>

          {!postsRaw?.length ? (
            <p className="text-muted">No posts published yet. Check back soon!</p>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {postsRaw.map((post: BlogPost) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group overflow-hidden rounded-2xl border border-border bg-surface/30 transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
                >
                  {post.cover_image_url && (
                    <div className="relative h-48 w-full overflow-hidden">
                      <Image
                        src={post.cover_image_url}
                        alt={post.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    {post.tags?.length > 0 && (
                      <div className="mb-3 flex flex-wrap gap-1.5">
                        {post.tags.slice(0, 3).map((t) => (
                          <span key={t} className="flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs text-primary">
                            <Tag className="size-2.5" /> {t}
                          </span>
                        ))}
                      </div>
                    )}
                    <h2 className="mb-2 text-lg font-semibold leading-snug group-hover:text-primary transition-colors">
                      {post.title}
                    </h2>
                    {post.excerpt && <p className="mb-4 line-clamp-2 text-sm text-muted">{post.excerpt}</p>}
                    <div className="flex items-center gap-4 text-xs text-muted">
                      {post.author && (
                        <span className="flex items-center gap-1"><User className="size-3" />{post.author}</span>
                      )}
                      {(post.published_at ?? post.created_at) && (
                        <span className="flex items-center gap-1">
                          <Calendar className="size-3" />
                          {new Date(post.published_at ?? post.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer s={settings} services={services} socialLinks={socialLinks} footerPages={footerPages} />
    </>
  );
}
