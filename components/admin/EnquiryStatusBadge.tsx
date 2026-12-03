import { Badge } from "@/components/ui/badge";
import type { EnquiryStatus } from "@/types/database";

const MAP: Record<EnquiryStatus, { label: string; variant: "default" | "accent" | "success" | "muted" }> = {
  new: { label: "New", variant: "accent" },
  read: { label: "Read", variant: "default" },
  replied: { label: "Replied", variant: "success" },
  archived: { label: "Archived", variant: "muted" },
};

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus | null }) {
  const m = MAP[status ?? "new"];
  return <Badge variant={m.variant}>{m.label}</Badge>;
}
