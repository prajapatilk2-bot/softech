"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import type { Testimonial } from "@/types/database";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { cn } from "@/lib/utils";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn("size-4", i < rating ? "fill-yellow-400 text-yellow-400" : "text-muted/30")}
        />
      ))}
    </div>
  );
}

function Avatar({ name, url }: { name: string; url: string | null }) {
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={name}
        className="size-12 rounded-full object-cover ring-2 ring-primary/20"
      />
    );
  }
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <div className="flex size-12 items-center justify-center rounded-full bg-brand-gradient text-sm font-bold text-white ring-2 ring-primary/20">
      {initials}
    </div>
  );
}

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const [current, setCurrent] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  if (!testimonials.length) return null;

  const prev = () => setCurrent((c) => (c - 1 + testimonials.length) % testimonials.length);
  const next = () => setCurrent((c) => (c + 1) % testimonials.length);

  return (
    <section id="testimonials" className="relative py-20 sm:py-28">
      {/* gradient bg */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-accent/[0.05] to-transparent"
        aria-hidden
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Client stories"
            title="What our clients say"
            description="Trusted by startups and enterprises across India and beyond."
          />
        </Reveal>

        {/* Desktop grid */}
        <div className="hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {testimonials.map((t, i) => (
            <Reveal key={t.id} delay={(i % 3) * 0.08}>
              <article className="glass flex h-full flex-col rounded-2xl p-6 sm:p-7">
                <Quote className="mb-4 size-8 shrink-0 text-primary/40" />
                <p className="flex-1 text-[15px] leading-relaxed text-muted">{t.content}</p>
                <div className="mt-6 flex items-center gap-3">
                  <Avatar name={t.name} url={t.avatar_url} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{t.name}</p>
                    <p className="truncate text-xs text-muted">
                      {[t.role, t.company].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <div className="ml-auto shrink-0">
                    <StarRating rating={t.rating} />
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Mobile carousel */}
        <div className="sm:hidden">
          <div className="overflow-hidden" ref={trackRef}>
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${current * 100}%)` }}
            >
              {testimonials.map((t) => (
                <article
                  key={t.id}
                  className="glass w-full shrink-0 rounded-2xl p-6"
                  style={{ flex: "0 0 100%" }}
                >
                  <Quote className="mb-4 size-7 text-primary/40" />
                  <p className="text-[15px] leading-relaxed text-muted">{t.content}</p>
                  <div className="mt-5 flex items-center gap-3">
                    <Avatar name={t.name} url={t.avatar_url} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{t.name}</p>
                      <p className="truncate text-xs text-muted">
                        {[t.role, t.company].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <StarRating rating={t.rating} />
                  </div>
                </article>
              ))}
            </div>
          </div>

          {testimonials.length > 1 && (
            <div className="mt-5 flex items-center justify-center gap-4">
              <button
                onClick={prev}
                aria-label="Previous"
                className="glass flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:text-foreground"
              >
                <ChevronLeft className="size-5" />
              </button>
              <div className="flex gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrent(i)}
                    aria-label={`Go to testimonial ${i + 1}`}
                    className={cn(
                      "size-2 rounded-full transition-all duration-300",
                      i === current ? "w-5 bg-primary" : "bg-muted/40"
                    )}
                  />
                ))}
              </div>
              <button
                onClick={next}
                aria-label="Next"
                className="glass flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:text-foreground"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
