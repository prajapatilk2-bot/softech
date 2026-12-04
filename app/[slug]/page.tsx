import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { getSiteSettings, getNavPages, getActiveServices, getActiveSocialLinks } from "@/lib/data";
import { createPublicClient } from "@/lib/supabase/public";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import type { Page } from "@/types/database";

export const revalidate = 60;

async function getPage(slug: string): Promise<Page | null> {
  const supabase = createPublicClient();
  const { data } = await (supabase.from("pages") as any)
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return data ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return {};
  return {
    title: page.meta_title ?? page.title,
    description: page.meta_description ?? page.excerpt,
    openGraph: page.cover_image_url ? { images: [page.cover_image_url] } : undefined,
  };
}

export default async function PublicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Block reserved system routes
  if (["admin", "api"].includes(slug)) notFound();

  const [page, settings, navPages, services, socialLinks] = await Promise.all([
    getPage(slug),
    getSiteSettings(),
    getNavPages(),
    getActiveServices(),
    getActiveSocialLinks(),
  ]);

  if (!page) notFound();

  const headerPages = navPages.filter((p) => p.show_in_header);
  const footerPages = navPages.filter((p) => p.show_in_footer);
  const headerHeight = parseInt(settings.header_height ?? "64", 10) || 64;
  const logoHeight = parseInt(settings.logo_height ?? "32", 10) || 32;

  return (
    <>
      <Header companyName={settings.company_name ?? ""} logoUrl={settings.logo_url} navPages={headerPages} headerHeight={headerHeight} logoHeight={logoHeight} />
      <main className="min-h-screen bg-background text-foreground" style={{ paddingTop: `${headerHeight}px` }}>
        {/* Cover image */}
        {page.cover_image_url && (
          <div className="relative h-64 w-full overflow-hidden sm:h-80 lg:h-96">
            <Image src={page.cover_image_url} alt={page.title} fill className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/80" />
          </div>
        )}

        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
          <h1 className="mb-4 text-4xl font-bold tracking-tight lg:text-5xl">{page.title}</h1>
          {page.excerpt && <p className="mb-10 text-lg text-muted">{page.excerpt}</p>}

          {page.content ? (
            <div
              className="prose prose-lg dark:prose-invert max-w-none
                prose-headings:font-bold prose-headings:tracking-tight
                prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                prose-img:rounded-xl prose-img:shadow-md
                prose-blockquote:border-primary prose-blockquote:text-muted"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          ) : (
            <p className="text-muted">This page has no content yet.</p>
          )}
        </div>
      </main>
      <Footer s={settings} services={services} socialLinks={socialLinks} footerPages={footerPages} />
    </>
  );
}
