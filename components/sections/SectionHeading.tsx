import { Reveal } from "@/components/motion/Reveal";

export function SectionHeading({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
      {eyebrow && (
        <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</span>
      )}
      <h2 className="text-fluid-h2 font-bold tracking-tight">{title}</h2>
      {description && <p className="mt-4 leading-relaxed text-muted">{description}</p>}
    </Reveal>
  );
}
