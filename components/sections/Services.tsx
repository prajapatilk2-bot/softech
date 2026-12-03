import type { Service } from "@/types/database";
import { getIcon } from "@/lib/icons";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

export function Services({ services }: { services: Service[] }) {
  if (!services.length) return null;
  return (
    <section id="services" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="What we do"
          title="Our Services"
          description="End-to-end software expertise — from the first sketch to a product running at scale."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {services.map((svc, i) => {
            const Icon = getIcon(svc.icon);
            return (
              <Reveal key={svc.id} delay={(i % 3) * 0.08} className="h-full">
                <article className="glass group relative h-full rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-[0_0_40px_-8px] hover:shadow-primary/40 sm:p-7">
                  <div className="mb-5 inline-flex size-12 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-lg shadow-primary/30">
                    <Icon className="size-6" />
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight">{svc.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{svc.description}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
