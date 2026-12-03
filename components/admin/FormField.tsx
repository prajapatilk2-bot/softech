import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function FormField({
  label, htmlFor, hint, className, children,
}: { label: string; htmlFor?: string; hint?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}
