import type { SiteSettings } from "@/types/database";
import { Reveal } from "@/components/motion/Reveal";


function CodeCard() {
  return (
    <div className="glass relative overflow-hidden rounded-3xl p-1.5 shadow-2xl shadow-primary/10">
      <div className="rounded-[1.25rem] bg-background/70 p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-1.5" aria-hidden>
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <pre className="overflow-x-auto font-mono text-[13px] leading-7 text-muted sm:text-sm" aria-hidden>
          <code>
            <span className="text-primary">const</span> <span className="text-accent">team</span> = {"{"}
            {"\n"}  craft: <span className="text-success">&quot;obsessive&quot;</span>,
            {"\n"}  stack: [<span className="text-success">&quot;TypeScript&quot;</span>, <span className="text-success">&quot;Cloud&quot;</span>],
            {"\n"}  ships: <span className="text-success">&quot;on time&quot;</span>,
            {"\n"}  quality: <span className="text-primary">true</span>,
            {"\n"}
            {"}"};
            {"\n\n"}
            <span className="text-primary">await</span> <span className="text-accent">build</span>(yourIdea);
          </code>
        </pre>
      </div>
      <div className="pointer-events-none absolute -bottom-16 -right-16 size-48 rounded-full bg-accent/20 blur-3xl" aria-hidden />
    </div>
  );
}

export function About({ s }: { s: SiteSettings }) {
  const stats = [
    { value: s.stat_1_value ?? "10+", label: s.stat_1_label ?? "Years" },
    { value: s.stat_2_value ?? "50+", label: s.stat_2_label ?? "Projects" },
    { value: s.stat_3_value ?? "99%", label: s.stat_3_label ?? "Satisfaction" },
    { value: s.stat_4_value ?? "24/7", label: s.stat_4_label ?? "Support" },
  ];

  return (
    <section id="about" className="relative py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-primary/[0.06] to-transparent" aria-hidden />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal className="order-2 lg:order-1">
            <CodeCard />
          </Reveal>
          <Reveal delay={0.1} className="order-1 lg:order-2">
            <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-[0.2em] text-accent">Who we are</span>
            <h2 className="text-fluid-h2 font-bold tracking-tight">{s.about_heading}</h2>
            <p className="mt-5 whitespace-pre-line leading-relaxed text-muted text-fluid-lead">{s.about_description}</p>
            <dl className="mt-9 grid grid-cols-2 gap-3 sm:gap-4">
              {stats.map((st) => (
                <div key={st.label} className="glass rounded-2xl p-4 sm:p-5">
                  <dt className="sr-only">{st.label}</dt>
                  <dd className="text-gradient text-3xl font-bold tracking-tight sm:text-4xl">{st.value}</dd>
                  <p className="mt-1 text-sm text-muted" aria-hidden>
                    {st.label}
                  </p>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
