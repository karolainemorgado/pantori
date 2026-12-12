import { Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";

// Selo de IA: toda validade sugerida aparece como estimativa (princípio Honest by default).
export function EstimatedBadge({ className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-powder-50 py-0.5 pr-2 pl-[7px] text-[11px] font-medium leading-tight text-brand",
        className,
      )}
    >
      <Sparkles size={11} strokeWidth={2} aria-hidden />
      Estimated
    </span>
  );
}
