"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ICON_NAMES, getIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

export function IconPicker({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  const [q, setQ] = useState("");
  const names = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return needle ? ICON_NAMES.filter((n) => n.toLowerCase().includes(needle)) : ICON_NAMES;
  }, [q]);
  const Selected = getIcon(value);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-gradient text-white"><Selected className="size-5" /></span>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search icons (selected: ${value || "none"})`} className="h-10 pl-9" aria-label="Search icons" />
        </div>
      </div>
      <div role="listbox" aria-label="Icons" className="grid max-h-44 grid-cols-6 gap-1.5 overflow-y-auto rounded-xl border border-border bg-background/50 p-2 sm:grid-cols-8">
        {names.map((n) => {
          const Icon = getIcon(n);
          return (
            <button
              key={n}
              type="button"
              role="option"
              aria-selected={value === n}
              title={n}
              onClick={() => onChange(n)}
              className={cn(
                "flex aspect-square cursor-pointer items-center justify-center rounded-lg border transition-colors",
                value === n ? "border-primary bg-primary/20 text-foreground" : "border-transparent text-muted hover:bg-border/50 hover:text-foreground",
              )}
            >
              <Icon className="size-5" />
            </button>
          );
        })}
        {!names.length && <p className="col-span-full py-4 text-center text-sm text-muted">No icons match “{q}”.</p>}
      </div>
    </div>
  );
}
