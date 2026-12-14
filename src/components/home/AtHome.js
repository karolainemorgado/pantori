import Link from "next/link";
import { ChevronRight, Package, Refrigerator, Snowflake } from "lucide-react";
import { CircleButton } from "@/components/ui/CircleButton";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { cn } from "@/lib/cn";
import { Odometer } from "@/components/ui/Odometer";
import { landAt } from "./Arrivals";

const plural = (n) => `${n} ${n === 1 ? "item" : "items"}`;

// Quantos chegaram do scan neste local, e quando o primeiro e o último pousam.
function arrived(arrivals, placeId) {
  if (!arrivals) return null;
  const idx = arrivals.items.map((i, k) => (i.place === placeId ? k : -1)).filter((k) => k >= 0);
  if (!idx.length) return null;
  return { n: idx.length, first: landAt(idx[0]), last: landAt(idx.at(-1)) };
}

// "8 items", girando do número antigo quando chegou coisa do scan.
function Count({ place, arrivals }) {
  const a = arrived(arrivals, place.id);
  if (!a) return plural(place.count);
  return (
    <>
      <Odometer value={place.count} from={Math.max(0, place.count - a.n)} delay={a.first} duration={a.last - a.first + 500} /> {place.count === 1 ? "item" : "items"}
    </>
  );
}

// Grade "At home" (bentô): despensa alta com recorte e seta, geladeira e freezer empilhados.
export function AtHome({ places, arrivals, size = "md", className }) {
  const lg = size === "lg";
  const by = (id) => places.find((p) => p.id === id);
  const pantry = by("pantry");
  const fridge = by("fridge");
  const freezer = by("freezer");
  return (
    <div className={cn("grid grid-cols-2", lg ? "gap-5" : "gap-x-2.5 gap-y-2", className)}>
      <div data-place-target="pantry" className={cn("relative row-span-2", lg ? "min-h-[440px]" : "min-h-[212px]")}>
        <NotchedShape variant="fridge" size={size} initial={lg ? { w: 265, h: 440 } : { w: 170, h: 212 }} />
        <Link href="/pantry?place=pantry" className={cn("press relative block h-full", lg ? "px-6 pt-[26px]" : "px-[18px] pt-5")}>
          <Package size={lg ? 28 : 24} strokeWidth={2} className="text-ultramar-700" aria-hidden />
          <p className={cn("font-semibold leading-tight", lg ? "mt-[26px] text-[22px]" : "mt-5 text-lg")}>{pantry.label}</p>
          <p className={cn("text-sm text-neutral-600", lg ? "mt-1.5" : "mt-1")}>
            <Count place={pantry} arrivals={arrivals} />
            {lg && pantry.useFirst > 0 && ` · ${pantry.useFirst} use first`}
          </p>
        </Link>
        <CircleButton
          href="/pantry?place=pantry"
          icon={ChevronRight}
          size={lg ? 56 : 48}
          label="Open pantry"
          className="absolute top-0 right-0"
        />
      </div>
      <PlaceTile place={fridge} icon={Refrigerator} lg={lg} arrivals={arrivals} />
      <PlaceTile place={freezer} icon={Snowflake} ring lg={lg} arrivals={arrivals} />
    </div>
  );
}

// Tile pequeno. Geladeira: branco com quarto de círculo. Freezer: azul claro com um anel.
function PlaceTile({ place, icon: Icon, ring, lg, arrivals }) {
  return (
    <Link
      href={`/pantry?place=${place.id}`}
      data-place-target={place.id}
      className={cn(
        "press relative block overflow-hidden",
        ring ? "bg-brand-subtle" : "bg-surface",
        lg ? "flex min-h-[210px] flex-col justify-between rounded-card p-6" : "h-[102px] rounded-block p-[18px]",
      )}
    >
      {ring ? (
        <span
          aria-hidden
          className={cn(
            "absolute rounded-full border-powder-200",
            lg ? "-right-10 -bottom-16 size-[150px] border-[22px]" : "-right-7 -bottom-12 size-[104px] border-[16px]",
          )}
        />
      ) : (
        <span aria-hidden className={cn("absolute right-0 bottom-0 rounded-tl-full bg-powder-200", lg ? "size-[85px]" : "size-[60px]")} />
      )}
      <Icon size={lg ? 26 : 22} strokeWidth={2} className="relative text-ultramar-700" aria-hidden />
      <div className={cn("relative leading-tight", lg ? "" : "mt-2.5")}>
        <p className={cn("font-semibold", lg ? "text-xl" : "text-[17px]")}>{place.label}</p>
        <p className={cn("text-neutral-600", lg ? "mt-1.5 text-sm" : "mt-1 text-[13px]")}><Count place={place} arrivals={arrivals} /></p>
      </div>
    </Link>
  );
}
