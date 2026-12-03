"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { HeroSlide, SiteSettings } from "@/types/database";
import { safeUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/Reveal";

function AbstractArt() {
  return (
    <svg viewBox="0 0 480 400" fill="none" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="hg2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6C63FF" />
          <stop offset="1" stopColor="#00D4FF" />
        </linearGradient>
        <radialGradient id="hr2" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#6C63FF" stopOpacity=".35" />
          <stop offset="1" stopColor="#6C63FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="240" cy="200" r="190" fill="url(#hr2)" />
      <g stroke="url(#hg2)" strokeWidth="1.5" opacity=".85">
        <circle cx="240" cy="200" r="150" strokeDasharray="4 8" />
        <circle cx="240" cy="200" r="105" />
        <circle cx="240" cy="200" r="58" />
        <path d="M90 200h300M240 50v300" opacity=".35" />
      </g>
      <g fill="url(#hg2)">
        <circle cx="240" cy="50" r="7" />
        <circle cx="390" cy="200" r="7" />
        <circle cx="135" cy="305" r="5" />
        <circle cx="345" cy="95" r="4" />
        <circle cx="240" cy="200" r="16" />
      </g>
      <rect x="150" y="150" width="180" height="100" rx="14" fill="#111118" fillOpacity=".7" stroke="url(#hg2)" />
      <g stroke="url(#hg2)" strokeWidth="3" strokeLinecap="round">
        <path d="M172 178h60M172 200h96M172 222h44" />
      </g>
    </svg>
  );
}

type SlideData = {
  heading: string;
  subheading: string;
  imageUrl: string | null;
  primaryText: string;
  primaryUrl: string;
  secondaryText: string;
  secondaryUrl: string;
};

function buildSlides(s: SiteSettings, slides: HeroSlide[]): SlideData[] {
  const base: SlideData = {
    heading: s.hero_heading ?? "",
    subheading: s.hero_subheading ?? "",
    imageUrl: s.hero_image_url ?? null,
    primaryText: s.hero_cta_primary_text ?? "Get Started",
    primaryUrl: safeUrl(s.hero_cta_primary_url) ?? "#contact",
    secondaryText: s.hero_cta_secondary_text ?? "View Products",
    secondaryUrl: safeUrl(s.hero_cta_secondary_url) ?? "#products",
  };

  if (!slides.length) return [base];

  return slides.map((sl) => ({
    heading: sl.heading ?? base.heading,
    subheading: sl.subheading ?? base.subheading,
    imageUrl: sl.image_url ?? base.imageUrl,
    primaryText: sl.cta_primary_text ?? base.primaryText,
    primaryUrl: safeUrl(sl.cta_primary_url) ?? base.primaryUrl,
    secondaryText: sl.cta_secondary_text ?? base.secondaryText,
    secondaryUrl: safeUrl(sl.cta_secondary_url) ?? base.secondaryUrl,
  }));
}

const variants = {
  enter: (dir: number) => ({ x: dir > 0 ? "60%" : "-60%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir < 0 ? "60%" : "-60%", opacity: 0 }),
};

export function HeroSlider({ s, slides: rawSlides }: { s: SiteSettings; slides: HeroSlide[] }) {
  const slides = buildSlides(s, rawSlides);
  const multi = slides.length > 1;
  const [[idx, dir], setPage] = useState([0, 0]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = useCallback(
    (newIdx: number, direction: number) => {
      setPage([(newIdx + slides.length) % slides.length, direction]);
    },
    [slides.length],
  );

  const startTimer = useCallback(() => {
    if (!multi) return;
    timerRef.current = setInterval(() => go(idx + 1, 1), 5000);
  }, [multi, go, idx]);

  useEffect(() => {
    startTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [startTimer]);

  const resetTimer = useCallback(
    (newIdx: number, direction: number) => {
      if (timerRef.current) clearInterval(timerRef.current);
      go(newIdx, direction);
    },
    [go],
  );

  const slide = slides[idx];

  return (
    <section id="top" className="relative flex min-h-dvh items-center overflow-hidden pb-16 pt-28 sm:pt-32">
      {/* Background blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-[10%] -top-[10%] size-[34rem] animate-blob rounded-full bg-primary/30 blur-[110px]" />
        <div className="absolute -right-[8%] top-[10%] size-[30rem] animate-blob-slow rounded-full bg-accent/20 blur-[110px]" />
        <div className="absolute bottom-[-15%] left-[30%] size-[28rem] animate-blob rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_72%)]" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8">
        {/* Text */}
        <div className="max-w-2xl">
          <Reveal>
            <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted sm:text-sm">
              <span className="size-1.5 rounded-full bg-success shadow-[0_0_8px] shadow-success" />
              {s.tagline}
            </span>
          </Reveal>

          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={idx}
              custom={dir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
            >
              <h1 className="text-gradient mt-6 pb-1 text-fluid-hero font-bold tracking-tight">{slide.heading}</h1>
              <p className="mt-6 max-w-xl text-fluid-lead leading-relaxed text-muted">{slide.subheading}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <a href={slide.primaryUrl}>
                    {slide.primaryText} <ArrowRight />
                  </a>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href={slide.secondaryUrl}>{slide.secondaryText}</a>
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots + arrows */}
          {multi && (
            <div className="mt-10 flex items-center gap-4">
              <button
                onClick={() => resetTimer(idx - 1, -1)}
                aria-label="Previous slide"
                className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-primary/50 hover:text-foreground"
              >
                <ChevronLeft className="size-4" />
              </button>

              <div className="flex gap-2">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => resetTimer(i, i > idx ? 1 : -1)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${i === idx ? "w-7 bg-primary" : "w-2 bg-border hover:bg-muted"}`}
                  />
                ))}
              </div>

              <button
                onClick={() => resetTimer(idx + 1, 1)}
                aria-label="Next slide"
                className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-primary/50 hover:text-foreground"
              >
                <ChevronRight className="size-4" />
              </button>

              <span className="ml-auto text-xs text-muted tabular-nums">{idx + 1} / {slides.length}</span>
            </div>
          )}
        </div>

        {/* Image */}
        <Reveal delay={0.2} className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="glass animate-float relative aspect-[6/5] overflow-hidden rounded-3xl p-2 shadow-2xl shadow-primary/10">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div
                key={idx + "-img"}
                custom={dir}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
                className="h-full w-full"
              >
                {slide.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={slide.imageUrl} alt="" className="h-full w-full rounded-2xl object-cover" />
                ) : (
                  <AbstractArt />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>

      {/* Swipe hint on mobile — hidden on desktop */}
      {multi && (
        <div className="pointer-events-none absolute bottom-20 left-1/2 flex -translate-x-1/2 items-center gap-1 text-[11px] text-muted/50 sm:hidden" aria-hidden>
          <ArrowLeft className="size-3" /> swipe <ArrowRight className="size-3" />
        </div>
      )}
    </section>
  );
}
