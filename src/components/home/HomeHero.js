import { ReceiptText, ScanLine } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { CircleButton } from "@/components/ui/CircleButton";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { cn } from "@/lib/cn";
import { CountUp } from "@/components/ui/CountUp";
import { Odometer } from "@/components/ui/Odometer";
import { ARRIVAL, landAt } from "./Arrivals";

// Hero "In your kitchen" (Warm): quantos itens há em casa e o que mudou na semana.
// O topo sobe numa curva à direita, onde fica o saco de compras recortado sobre um círculo claro.
// O botão do encaixe abre o scan da nota. "lg" é a versão do desktop.
export function KitchenHero({ kitchen, arrivals, size = "md", className }) {
  const lg = size === "lg";
  const chips = [
    kitchen.addedWeek > 0 && `${kitchen.addedWeek} added this week`,
    kitchen.usedUp > 0 && `${kitchen.usedUp} used up`,
  ].filter(Boolean);

  return (
    <section className={className} aria-label="In your kitchen">
      <div className={cn("relative", lg ? "h-80" : "h-[204px]")}>
        <NotchedShape variant="hero" bump size={size} initial={lg ? { w: 550, h: 320 } : { w: 350, h: 204 }} />
        <img
          src="/food/grocery-bag.webp"
          alt=""
          aria-hidden
          draggable={false}
          className={cn(
            "food-float pointer-events-none absolute select-none",
            lg ? "-top-[72px] right-[82px] h-[210px]" : "-top-[62px] right-[43px] h-[158px]",
          )}
        />
        <div className={cn("relative text-white", lg ? "p-7" : "p-[22px]")}>
          <p className={cn("font-medium text-powder-200", lg ? "text-base" : "text-sm")}>In your kitchen</p>
          <div className={cn("flex items-center", lg ? "mt-1 -ml-0.5 gap-5" : "mt-0.5 -ml-0.5 gap-4")}>
            <span
              className={cn(
                "font-semibold",
                lg ? "text-[120px] leading-[130px] tracking-[-0.04em]" : "text-[88px] leading-[96px] tracking-[-0.04em]",
              )}
            >
              {arrivals ? (
                <Odometer
                  value={kitchen.count}
                  from={Math.min(arrivals.before, kitchen.count)}
                  delay={landAt(0)}
                  duration={landAt(arrivals.items.length - 1) - landAt(0) + ARRIVAL.gap * 4}
                />
              ) : (
                <CountUp value={kitchen.count} />
              )}
            </span>
            <p className={cn("font-medium", lg ? "text-[22px] leading-[30px]" : "text-[17px] leading-[23px]")}>
              {kitchen.count === 1 ? "item" : "items"}
              <br />
              at home
            </p>
          </div>
        </div>
        {chips.length > 0 && (
          <ul className={cn("absolute flex gap-2", lg ? "bottom-7 left-7" : "bottom-[22px] left-[22px]")}>
            {chips.map((c) => (
              <li key={c}>
                <Chip variant="onBrand">{c}</Chip>
              </li>
            ))}
          </ul>
        )}
        <CircleButton
          href="/add/receipt"
          data-arrival-source=""
          icon={ScanLine}
          size={lg ? 72 : 62}
          tone="brand"
          label="Scan receipt"
          className="absolute right-0 bottom-0"
        />
      </div>
    </section>
  );
}

// Hero do estado vazio: convida a escanear a última nota.
export function EmptyHero({ size = "md", className }) {
  const lg = size === "lg";
  return (
    <section className={className} aria-label="Get started">
      <div className={cn("relative", lg ? "h-80" : "h-[236px]")}>
        <NotchedShape variant="hero" size={size} initial={lg ? { w: 550, h: 320 } : { w: 350, h: 236 }} />
        <div className={cn("relative text-white", lg ? "p-7 pr-28" : "p-[22px] pr-20")}>
          <p className={cn("font-medium text-powder-200", lg ? "text-base" : "text-sm")}>Get started</p>
          <h2 className={cn("mt-2 font-semibold tracking-[-0.01em]", lg ? "text-[40px] leading-[46px]" : "text-[30px] leading-[34px]")}>
            Your pantry
            <br />
            is empty
          </h2>
          <p className={cn("mt-3 text-white/90", lg ? "max-w-80 text-base leading-6" : "text-sm leading-5")}>
            Scan your last receipt to fill it in seconds. You check every item before it&apos;s saved.
          </p>
        </div>
        <CircleButton
          href="/add/receipt"
          icon={ReceiptText}
          size={lg ? 72 : 62}
          tone="brand"
          label="Scan receipt"
          className="absolute right-0 bottom-0"
        />
      </div>
    </section>
  );
}
