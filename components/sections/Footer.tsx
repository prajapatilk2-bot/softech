import Link from "next/link";
import { Github, Instagram, Linkedin, Mail, MapPin, Phone, Twitter } from "lucide-react";
import type { Service, SiteSettings } from "@/types/database";
import { safeUrl } from "@/lib/utils";
import { Logo } from "./Logo";

const QUICK = [
  { href: "#services", label: "Services" },
  { href: "#products", label: "Products" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export function Footer({ s, services }: { s: SiteSettings; services: Service[] }) {
  const name = s.company_name ?? "";
  const socials = [
    { url: safeUrl(s.linkedin_url), label: "LinkedIn", Icon: Linkedin },
    { url: safeUrl(s.twitter_url), label: "Twitter", Icon: Twitter },
    { url: safeUrl(s.github_url), label: "GitHub", Icon: Github },
    { url: safeUrl(s.instagram_url), label: "Instagram", Icon: Instagram },
  ].filter((x) => x.url);
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface/50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:pr-6">
            <Logo name={name} logoUrl={s.logo_url} />
            {s.tagline && <p className="mt-4 text-sm leading-relaxed text-muted">{s.tagline}</p>}
            {!!socials.length && (
              <div className="mt-5 flex gap-2">
                {socials.map(({ url, label, Icon }) => (
                  <a
                    key={label}
                    href={url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-primary/60 hover:text-foreground"
                  >
                    <Icon className="size-[18px]" />
                  </a>
                ))}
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
                <li className="flex gap-2.5"><Mail className="mt-0.5 size-4 shrink-0 text-accent" /><a href={`mailto:${s.email}`} className="break-all hover:text-foreground">{s.email}</a></li>
              )}
              {s.phone && (
                <li className="flex gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-accent" /><a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="hover:text-foreground">{s.phone}</a></li>
              )}
              {s.address && (
                <li className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-accent" /><span>{s.address}</span></li>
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
