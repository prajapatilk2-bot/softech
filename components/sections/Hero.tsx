import { ArrowRight } from "lucide-react";
import type { SiteSettings } from "@/types/database";
import { safeUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/Reveal";

function AbstractArt() {
  return (
    <svg viewBox="0 0 480 400" fill="none" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6C63FF" />
          <stop offset="1" stopColor="#00D4FF" />
        </linearGradient>
        <radialGradient id="hr" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#6C63FF" stopOpacity=".35" />
          <stop offset="1" stopColor="#6C63FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="240" cy="200" r="190" fill="url(#hr)" />
      <g stroke="url(#hg)" strokeWidth="1.5" opacity=".85">
        <circle cx="240" cy="200" r="150" strokeDasharray="4 8" />
        <circle cx="240" cy="200" r="105" />
        <circle cx="240" cy="200" r="58" />
        <path d="M90 200h300M240 50v300" opacity=".35" />
      </g>
      <g fill="url(#hg)">
        <circle cx="240" cy="50" r="7" />
        <circle cx="390" cy="200" r="7" />
        <circle cx="135" cy="305" r="5" />
        <circle cx="345" cy="95" r="4" />
        <circle cx="240" cy="200" r="16" />
      </g>
      <rect x="150" y="150" width="180" height="100" rx="14" fill="#111118" fillOpacity=".7" stroke="url(#hg)" />
      <g stroke="url(#hg)" strokeWidth="3" strokeLinecap="round">
        <path d="M172 178h60M172 200h96M172 222h44" />
      </g>
    </svg>
  );
}

export function Hero({ s }: { s: SiteSettings }) {
  const primary = safeUrl(s.hero_cta_primary_url) ?? "#contact";
  const secondary = safeUrl(s.hero_cta_secondary_url) ?? "#products";

  return (
    <section id="top" className="relative flex min-h-dvh items-center overflow-hidden pb-16 pt-28 sm:pt-32">
      {/* CSS-only animated mesh gradient */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-[10%] -top-[10%] size-[34rem] animate-blob rounded-full bg-primary/30 blur-[110px]" />
        <div className="absolute -right-[8%] top-[10%] size-[30rem] animate-blob-slow rounded-full bg-accent/20 blur-[110px]" />
        <div className="absolute bottom-[-15%] left-[30%] size-[28rem] animate-blob rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_72%)]" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8">
        <div className="max-w-2xl">
          <Reveal>
            <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted sm:text-sm">
              <span className="size-1.5 rounded-full bg-success shadow-[0_0_8px] shadow-success" />
              {s.tagline}
            </span>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="text-gradient mt-6 pb-1 text-fluid-hero font-bold tracking-tight">{s.hero_heading}</h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-6 max-w-xl text-fluid-lead leading-relaxed text-muted">{s.hero_subheading}</p>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <a href={primary}>
                  {s.hero_cta_primary_text} <ArrowRight />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href={secondary}>{s.hero_cta_secondary_text}</a>
              </Button>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.2} className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="glass animate-float relative aspect-[6/5] overflow-hidden rounded-3xl p-2 shadow-2xl shadow-primary/10">
            {s.hero_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.hero_image_url} alt="" className="h-full w-full rounded-2xl object-cover" />
            ) : (
              <AbstractArt />
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
