import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSiteSettings } from "@/lib/data";
import { Logo } from "./Logo";

export async function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  const s = await getSiteSettings();
  return (
    <div className="min-h-dvh">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Home"><Logo name={s.company_name ?? ""} logoUrl={s.logo_url} /></Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
            <ArrowLeft className="size-4" /> Back to site
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-fluid-h2 font-bold">{title}</h1>
        <p className="mt-2 text-sm text-muted">Last updated: {new Date().getFullYear()}</p>
        <div className="mt-8 space-y-6 leading-relaxed text-muted [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground">
          {children}
        </div>
        {s.email && (
          <p className="mt-10 text-sm text-muted">
            Questions? Contact us at <a className="text-primary hover:underline" href={`mailto:${s.email}`}>{s.email}</a>.
          </p>
        )}
      </main>
    </div>
  );
}
