import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Production origin, no trailing slash. */
export function siteUrl(canonical?: string | null): string {
  const raw = canonical || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

/** Digits-only phone number for wa.me links. */
export function whatsappDigits(value?: string | null): string | null {
  const digits = (value ?? "").replace(/\D/g, "");
  return digits.length >= 6 ? digits : null;
}

/** Only allow http(s), mailto, tel, in-page (#) and root-relative URLs. Blocks javascript: etc. */
export function safeUrl(url?: string | null): string | null {
  if (!url) return null;
  const u = url.trim();
  if (/^(https?:\/\/|mailto:|tel:|#|\/(?!\/))/i.test(u)) return u;
  return null;
}

export function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const GA4_RE = /^G-[A-Z0-9]{4,}$/;
export const GTM_RE = /^GTM-[A-Z0-9]{4,}$/;
export const PIXEL_RE = /^\d{8,20}$/;
