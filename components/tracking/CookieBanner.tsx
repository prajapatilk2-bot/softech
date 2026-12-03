"use client";

import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Consent } from "@/lib/analytics";

export function CookieBanner({ onChoose }: { onChoose: (c: Consent) => void }) {
  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="glass fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl p-4 shadow-2xl sm:bottom-5 sm:flex-row sm:items-center sm:gap-5 sm:px-5"
    >
      <Cookie className="hidden size-5 shrink-0 text-accent sm:block" aria-hidden />
      <p className="flex-1 text-sm leading-relaxed text-muted">
        We use cookies for analytics and advertising. Accept or decline.
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => onChoose("declined")}>
          Decline
        </Button>
        <Button size="sm" className="flex-1 sm:flex-none" onClick={() => onChoose("accepted")}>
          Accept
        </Button>
      </div>
    </div>
  );
}
