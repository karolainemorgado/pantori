import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

// Botão da barra de ferramentas (Sort, Filters). Ativo em ultramar quando há filtro ligado.
export function ToolbarButton({ icon: Icon, label, active = false, chevron = true, className, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "press inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-medium whitespace-nowrap",
        active ? "bg-brand text-white" : "bg-surface text-fg active:bg-surface-muted",
        className,
      )}
      {...props}
    >
      {Icon && <Icon size={18} strokeWidth={2} aria-hidden />}
      {label}
      {chevron && <ChevronDown size={16} strokeWidth={2} aria-hidden className={active ? "text-powder-200" : "text-neutral-500"} />}
    </button>
  );
}
