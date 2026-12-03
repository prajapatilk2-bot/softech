"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { trackWhatsAppClick } from "@/lib/analytics";

/** All WhatsApp links go through here: https://wa.me/{number}, tracked in GA4 + Meta Pixel. */
export function WhatsAppLink({
  number,
  children,
  onClick,
  ...rest
}: { number: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        trackWhatsAppClick();
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
