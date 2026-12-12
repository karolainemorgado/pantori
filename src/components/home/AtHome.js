import Link from "next/link";
import { ChevronRight, Package, Refrigerator, Snowflake } from "lucide-react";
import { CircleButton } from "@/components/ui/CircleButton";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { cn } from "@/lib/cn";

const plural = (n) => `${n} ${n === 1 ? "item" : "items"}`;

// Grade "At home": geladeira alta com recorte, despensa e freezer menores.
export function AtHome({ places, size = "md", className }) {
  const lg = size === "lg";
  const [fridge, pantry, freezer] = places;
  return (
    <div className={cn("grid grid-cols-2", lg ? "gap-5" : "gap-x-2.5 gap-y-2", className)}>
      <div className={cn("relative row-span-2", lg ? "min-h-[440px]" : "min-h-[212px]")}>
        <NotchedShape variant="fridge" size={size} initial={lg ? { w: 265, h: 440 } : { w: 170, h: 212 }} />
        <Link href="/pantry?place=fridge" className={cn("press relative block h-full", lg ? "px-6 pt-[26px]" : "px-[18px] pt-5")}>
          <Refrigerator size={lg ? 28 : 24} strokeWidth={2} className="text-ultramar-700" aria-hidden />
          <p className={cn("font-semibold leading-tight", lg ? "mt-[26px] text-[22px]" : "mt-5 text-lg")}>{fridge.label}</p>
          <p className={cn("text-sm text-neutral-600", lg ? "mt-1.5" : "mt-1")}>
            {plural(fridge.count)}
            {lg && fridge.useFirst > 0 && ` · ${fridge.useFirst} use first`}
          </p>
        </Link>
        <CircleButton
          href="/pantry?place=fridge"
          icon={ChevronRight}
          size={lg ? 56 : 48}
          label="Open fridge"
          className="absolute top-0 right-0"
        />
      </div>
      <PlaceTile place={pantry} icon={Package} shape="bg-surface-muted" lg={lg} />
      <PlaceTile place={freezer} icon={Snowflake} shape="bg-powder-100" lg={lg} />
    </div>
  );
}

function PlaceTile({ place, icon: Icon, shape, lg }) {
  return (
    <Link
      href={`/pantry?place=${place.id}`}
      className={cn(
        "press relative block overflow-hidden bg-surface",
        lg ? "flex min-h-[210px] flex-col justify-between rounded-card p-6" : "h-[102px] rounded-block p-[18px]",
      )}
    >
      {/* quarto de círculo no canto */}
      <span
        aria-hidden
        className={cn("absolute right-0 bottom-0 rounded-tl-full", lg ? "size-[85px]" : "size-[60px]", shape)}
      />
      <Icon size={lg ? 26 : 22} strokeWidth={2} className="relative text-ultramar-700" aria-hidden />
      <div className={cn("relative leading-tight", lg ? "" : "mt-2.5")}>
        <p className={cn("font-semibold", lg ? "text-xl" : "text-[17px]")}>{place.label}</p>
        <p className={cn("text-neutral-600", lg ? "mt-1.5 text-sm" : "mt-1 text-[13px]")}>{plural(place.count)}</p>
      </div>
    </Link>
  );
}
