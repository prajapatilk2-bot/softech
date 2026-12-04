import { cn } from "@/lib/utils";

export function Logo({
  name,
  logoUrl,
  logoHeight,
  className,
}: {
  name: string;
  logoUrl?: string | null;
  logoHeight?: number;
  className?: string;
}) {
  const h = logoHeight ?? 32;

  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={logoUrl}
        alt={name}
        style={{ height: `${h}px`, maxWidth: `${Math.round(h * 5.5)}px` }}
        className={cn("w-auto object-contain", className)}
      />
    );
  }

  // Gradient text fallback — scale font with logo height
  const fontSize = Math.max(14, Math.round(h * 0.65));
  return (
    <span
      className={cn("text-gradient font-bold tracking-tight leading-none", className)}
      style={{ fontSize: `${fontSize}px` }}
    >
      {name}
    </span>
  );
}
