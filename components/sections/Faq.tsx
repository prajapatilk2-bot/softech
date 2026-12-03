"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Faq } from "@/types/database";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { cn } from "@/lib/utils";

function FaqItem({ faq, open, onToggle }: { faq: Faq; open: boolean; onToggle: () => void }) {
  return (
    <div className="glass rounded-2xl overflow-hidden transition-all duration-200">
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-medium transition-colors hover:text-primary"
      >
        <span className="text-[15px] leading-snug sm:text-base">{faq.question}</span>
        <ChevronDown
          className={cn(
            "size-5 shrink-0 text-muted transition-transform duration-300",
            open && "rotate-180 text-primary"
          )}
        />
      </button>
      <div
        className={cn(
          "overflow-hidden transition-all duration-300",
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <p className="px-6 pb-5 text-[15px] leading-relaxed text-muted">{faq.answer}</p>
      </div>
    </div>
  );
}

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  if (!faqs.length) return null;

  // Group by category
  const categories = Array.from(new Set(faqs.map((f) => f.category ?? "General")));
  const grouped = categories.map((cat) => ({
    cat,
    items: faqs.filter((f) => (f.category ?? "General") === cat),
  }));

  const toggle = (id: string) => setOpenId((cur) => (cur === id ? null : id));

  return (
    <section id="faq" className="relative py-20 sm:py-28">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-primary/[0.04] to-transparent"
        aria-hidden
      />
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="FAQ"
            title="Frequently asked questions"
            description="Everything you want to know before we get started."
          />
        </Reveal>

        <div className="space-y-10">
          {grouped.map(({ cat, items }) => (
            <div key={cat}>
              {categories.length > 1 && (
                <Reveal>
                  <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-accent">
                    {cat}
                  </h3>
                </Reveal>
              )}
              <div className="space-y-3">
                {items.map((faq, i) => (
                  <Reveal key={faq.id} delay={i * 0.04}>
                    <FaqItem
                      faq={faq}
                      open={openId === faq.id}
                      onToggle={() => toggle(faq.id)}
                    />
                  </Reveal>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
