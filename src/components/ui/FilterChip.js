import { cn } from "@/lib/cn";

// Filtro de local com contagem. Ativo em ultramar.
export function FilterChip({ label, count, active = false, className, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "press inline-flex items-center gap-1.5 rounded-full px-3 py-[9px] text-sm leading-tight",
        active ? "bg-brand text-white" : "bg-surface text-fg active:bg-surface-muted",
        className,
      )}
      {...props}
    >
      {label}
      {count != null && (
        <span className={cn("text-[13px]", active ? "text-powder-200" : "text-neutral-500")}>{count}</span>
      )}
    </button>
  );
}
