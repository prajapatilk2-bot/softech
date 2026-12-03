import { Linkedin, Twitter } from "lucide-react";
import type { TeamMember } from "@/types/database";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";

function MemberCard({ member }: { member: TeamMember }) {
  const initials = member.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <article className="glass group flex flex-col items-center rounded-2xl p-6 text-center transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50">
      {/* Avatar */}
      <div className="relative mb-4">
        {member.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={member.avatar_url}
            alt={member.name}
            className="size-24 rounded-full object-cover ring-4 ring-primary/20 transition-all duration-300 group-hover:ring-primary/50"
          />
        ) : (
          <div className="flex size-24 items-center justify-center rounded-full bg-brand-gradient text-2xl font-bold text-white ring-4 ring-primary/20 transition-all duration-300 group-hover:ring-primary/50">
            {initials}
          </div>
        )}
      </div>

      <h3 className="text-lg font-semibold tracking-tight">{member.name}</h3>
      <p className="mt-1 text-sm font-medium text-primary">{member.role}</p>

      {member.bio && (
        <p className="mt-3 text-[14px] leading-relaxed text-muted">{member.bio}</p>
      )}

      {(member.linkedin_url || member.twitter_url) && (
        <div className="mt-4 flex items-center gap-3">
          {member.linkedin_url && (
            <a
              href={member.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${member.name} on LinkedIn`}
              className="rounded-lg p-2 text-muted transition-colors hover:bg-primary/10 hover:text-primary"
            >
              <Linkedin className="size-4" />
            </a>
          )}
          {member.twitter_url && (
            <a
              href={member.twitter_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${member.name} on Twitter`}
              className="rounded-lg p-2 text-muted transition-colors hover:bg-primary/10 hover:text-primary"
            >
              <Twitter className="size-4" />
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export function Team({ members }: { members: TeamMember[] }) {
  if (!members.length) return null;

  return (
    <section id="team" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="The people"
            title="Meet the team"
            description="A small, focused team that cares deeply about craft, quality, and your success."
          />
        </Reveal>

        <div
          className={
            members.length === 1
              ? "mx-auto max-w-xs"
              : members.length === 2
              ? "mx-auto grid max-w-2xl grid-cols-2 gap-5"
              : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4"
          }
        >
          {members.map((member, i) => (
            <Reveal key={member.id} delay={(i % 4) * 0.08}>
              <MemberCard member={member} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
