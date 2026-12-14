import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

// Linha de opção única (ordenar): rótulo, dica e marcador redondo à direita.
export function OptionRow({ label, hint, selected = false, className, ...props }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={cn("press flex w-full items-center gap-3 rounded-[18px] px-4 py-2.5 text-left", selected ? "bg-powder-50" : "hover:bg-canvas", className)}
      {...props}
    >
      <span className="min-w-0 flex-1 leading-tight">
        <span className={cn("block text-[15px] font-semibold", selected ? "text-brand" : "text-fg")}>{label}</span>
        {hint && <span className="mt-0.5 block text-[13px] text-neutral-600">{hint}</span>}
      </span>
      <span
        aria-hidden
        className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", selected ? "check-pop bg-brand text-white" : "border-2 border-neutral-300")}
      >
        {selected && <Check size={14} strokeWidth={2.75} />}
      </span>
    </button>
  );
}
