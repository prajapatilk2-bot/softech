import { cn } from "@/lib/utils";

export function Logo({ name, logoUrl, className }: { name: string; logoUrl?: string | null; className?: string }) {
  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logoUrl} alt={name} className={cn("h-8 w-auto max-w-[180px] object-contain", className)} />;
  }
  return <span className={cn("text-gradient text-xl font-bold tracking-tight", className)}>{name}</span>;
}
