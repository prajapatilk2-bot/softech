import Link from "next/link";
import {
  ExternalLink, Github, Instagram, Linkedin, Mail, MapPin,
  MessageCircle, Phone, Twitter, Youtube,
} from "lucide-react";
import type { Page, Service, SiteSettings, SocialLink } from "@/types/database";
import { Logo } from "./Logo";

const QUICK = [
  { href: "#services", label: "Services" },
  { href: "#products", label: "Products" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

/** Detect icon from URL or label. Returns a Lucide icon component. */
function detectIcon(url: string, label: string) {
  const u = url.toLowerCase();
  const l = label.toLowerCase();
  if (u.includes("wa.me") || u.includes("whatsapp") || l.includes("whatsapp")) return MessageCircle;
  if (u.startsWith("mailto:") || l.includes("email") || l.includes("mail")) return Mail;
  if (u.includes("linkedin")) return Linkedin;
  if (u.includes("twitter") || u.includes("x.com") || l.includes("twitter")) return Twitter;
  if (u.includes("github")) return Github;
  if (u.includes("instagram")) return Instagram;
  if (u.includes("youtube") || l.includes("youtube")) return Youtube;
  if (u.includes("tel:") || l.includes("phone") || l.includes("call")) return Phone;
  return ExternalLink;
}

/** Build the href: wa.me links → direct WhatsApp, mailto → email client, else new tab. */
function buildHref(url: string): string {
  if (url.startsWith("mailto:") || url.startsWith("tel:") || url.startsWith("https://wa.me")) return url;
  if (url.startsWith("http")) return url;
  return `https://${url}`;
}

function buildTarget(url: string): string {
  // mailto: and tel: open the native app — no blank tab
  if (url.startsWith("mailto:") || url.startsWith("tel:") || url.startsWith("https://wa.me")) return "_self";
  return "_blank";
}

export function Footer({
  s,
  services,
  socialLinks = [],
  footerPages = [],
}: {
  s: SiteSettings;
  services: Service[];
  socialLinks?: SocialLink[];
  footerPages?: Pick<Page, "id" | "title" | "slug" | "footer_order">[];
}) {
  const name = s.company_name ?? "";
  const year = new Date().getFullYear();
  const sortedFooterPages = [...footerPages].sort((a, b) => a.footer_order - b.footer_order);

  return (
    <footer className="border-t border-border bg-surface/50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:pr-6">
            <Logo name={name} logoUrl={s.logo_url} />
            {s.tagline && <p className="mt-4 text-sm leading-relaxed text-muted">{s.tagline}</p>}

            {!!socialLinks.length && (
              <div className="mt-5 flex flex-wrap gap-2">
                {socialLinks.map(({ url, label }) => {
                  const Icon = detectIcon(url, label);
                  const href = buildHref(url);
                  const target = buildTarget(url);
                  return (
                    <a
                      key={label + url}
                      href={href}
                      target={target}
                      rel={target === "_blank" ? "noopener noreferrer" : undefined}
                      aria-label={label}
                      title={label}
                      className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-primary/60 hover:text-foreground"
                    >
                      <Icon className="size-[18px]" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <nav aria-label="Quick links">
            <h4 className="mb-4 text-sm font-semibold">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-muted">
              {QUICK.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="transition-colors hover:text-foreground">{l.label}</a>
                </li>
              ))}
              <li>
                <Link href="/blog" className="transition-colors hover:text-foreground">Blog</Link>
              </li>
              {sortedFooterPages.map((p) => (
                <li key={p.id}>
                  <Link href={`/${p.slug}`} className="transition-colors hover:text-foreground">{p.title}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h4 className="mb-4 text-sm font-semibold">Services</h4>
            <ul className="space-y-2.5 text-sm text-muted">
              {services.slice(0, 6).map((svc) => (
                <li key={svc.id}>
                  <a href="#services" className="transition-colors hover:text-foreground">{svc.title}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold">Contact Info</h4>
            <ul className="space-y-3 text-sm text-muted">
              {s.email && (
                <li className="flex gap-2.5">
                  <Mail className="mt-0.5 size-4 shrink-0 text-accent" />
                  <a href={`mailto:${s.email}`} className="break-all hover:text-foreground">{s.email}</a>
                </li>
              )}
              {s.phone && (
                <li className="flex gap-2.5">
                  <Phone className="mt-0.5 size-4 shrink-0 text-accent" />
                  <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="hover:text-foreground">{s.phone}</a>
                </li>
              )}
              {s.address && (
                <li className="flex gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                  <span>{s.address}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-sm text-muted sm:flex-row">
          <p>© {year} {name}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-foreground">Terms</Link>
          </div>
          <p>Powered by {name}</p>
        </div>
      </div>
    </footer>
  );
}
