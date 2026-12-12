import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { TONE_CLASSES } from "@/lib/expiry";
import { EstimatedBadge } from "./EstimatedBadge";
import { IconTile } from "./IconTile";

// Linha da despensa (Pantry row): tile tingido, nome, quantidade e local, validade à direita.
export function PantryRow({ name, category, detail, expiry, tone, estimated, className, ...props }) {
  return (
    <div className={cn("flex items-center gap-3.5 py-2.5 pr-[18px] pl-3.5", className)} {...props}>
      <IconTile category={category} tone={tone} />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-base font-semibold text-fg">{name}</p>
        <p className="mt-0.5 truncate text-[13px] text-neutral-600">{detail}</p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className={cn("text-[13px] font-semibold leading-tight", TONE_CLASSES[tone].text)}>{expiry}</span>
        {estimated && <EstimatedBadge />}
      </div>
    </div>
  );
}

// Linha "Coming up" da Home. No celular o tile fica à direita; no desktop, à esquerda com chevron.
export function ComingUpRow({ name, category, expiry, tone, layout = "mobile", className }) {
  const t = TONE_CLASSES[tone];
  if (layout === "desktop") {
    return (
      <div className={cn("flex items-center gap-3.5 px-[18px] py-3", className)}>
        <IconTile category={category} tone={tone} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-base font-semibold text-fg">{name}</p>
          <p className={cn("mt-0.5 text-[13px] font-medium", t.text)}>{expiry}</p>
        </div>
        <ChevronRight size={20} strokeWidth={2} className="text-neutral-400" aria-hidden />
      </div>
    );
  }
  return (
    <div className={cn("flex h-[68px] items-center justify-between rounded-row bg-surface pr-3 pl-[18px]", className)}>
      <div className="min-w-0 leading-tight">
        <p className="truncate text-base font-semibold text-fg">{name}</p>
        <p className={cn("mt-1 text-[13px] font-medium", t.text)}>{expiry}</p>
      </div>
      <IconTile category={category} tone={tone} />
    </div>
  );
}
