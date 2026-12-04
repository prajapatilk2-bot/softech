"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "./Logo";
import type { Page } from "@/types/database";

// Fixed homepage anchor links always shown
const HOME_LINKS = [
  { href: "#services", label: "Services" },
  { href: "#products", label: "Products" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export function Header({
  companyName,
  logoUrl,
  logoHeight,
  headerHeight,
  navPages = [],
}: {
  companyName: string;
  logoUrl?: string | null;
  logoHeight?: number;
  headerHeight?: number;
  navPages?: Pick<Page, "id" | "title" | "slug" | "header_order">[];
}) {
  const hh = headerHeight ?? 64;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Merge home anchors + DB custom pages sorted by header_order
  const sortedPages = [...navPages].sort((a, b) => a.header_order - b.header_order);
  const allLinks = [
    ...HOME_LINKS,
    ...sortedPages.map((p) => ({ href: `/${p.slug}`, label: p.title })),
    { href: "/blog", label: "Blog" },
  ];

  return (
    <header
      style={{ height: `${hh}px` }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "border-b border-border/70 bg-background/75 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label={`${companyName} — home`} onClick={() => setOpen(false)}>
          <Logo name={companyName} logoUrl={logoUrl} logoHeight={logoHeight} />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {allLinks.map((l) => (
            l.href.startsWith("#") ? (
              <a
                key={l.href}
                href={l.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                {l.label}
              </a>
            ) : (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                {l.label}
              </Link>
            )
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild size="sm" className="hidden md:inline-flex">
            <a href="#contact">Get in Touch</a>
          </Button>
          <button
            type="button"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-foreground hover:bg-border/50 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 pb-5 pt-2">
              {allLinks.map((l) => (
                l.href.startsWith("#") ? (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-base font-medium text-foreground hover:bg-border/50"
                  >
                    {l.label}
                  </a>
                ) : (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-base font-medium text-foreground hover:bg-border/50"
                  >
                    {l.label}
                  </Link>
                )
              ))}
              <Button asChild className="mt-2">
                <a href="#contact" onClick={() => setOpen(false)}>Get in Touch</a>
              </Button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
