import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { Product } from "@/types/database";
import { safeUrl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

export function Products({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section id="products" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Ready-made software"
          title="Our Products"
          description="Battle-tested SaaS tools we build, run and support — ready to use today."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {products.map((p, i) => {
            const demo = safeUrl(p.demo_url);
            const buy = safeUrl(p.buy_url) ?? "#contact";
            return (
              <Reveal key={p.id} delay={(i % 3) * 0.08} className="h-full">
                <article className="glass group flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-[0_0_40px_-8px] hover:shadow-primary/40">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {p.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.image_url}
                        alt={p.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/40 via-primary/10 to-accent/30 transition-transform duration-500 group-hover:scale-110">
                        <span className="text-gradient text-5xl font-bold opacity-80">{p.name.slice(0, 2)}</span>
                      </div>
                    )}
                    {p.badge && (
                      <Badge variant="accent" className="absolute left-3 top-3 bg-background/70 backdrop-blur">
                        {p.badge}
                      </Badge>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl font-semibold tracking-tight">{p.name}</h3>
                      {p.price && <span className="text-gradient shrink-0 text-lg font-bold">{p.price}</span>}
                    </div>
                    <p className="mt-2.5 flex-1 text-[15px] leading-relaxed text-muted">{p.description}</p>

                    {!!p.tech_stack?.length && (
                      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tech stack">
                        {p.tech_stack.map((t) => (
                          <li key={t} className="rounded-md border border-border bg-background/50 px-2 py-0.5 text-xs text-muted">
                            {t}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-6 flex gap-3">
                      {demo && (
                        <Button asChild variant="outline" size="sm" className="flex-1">
                          <a href={demo} target="_blank" rel="noopener noreferrer">
                            Demo <ExternalLink />
                          </a>
                        </Button>
                      )}
                      <Button asChild size="sm" className="flex-1">
                        <a href={buy} {...(buy.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                          Get Started <ArrowUpRight />
                        </a>
                      </Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
