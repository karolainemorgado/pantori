import Link from "next/link";
import { ChefHat, ReceiptText } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { CircleButton } from "@/components/ui/CircleButton";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { cn } from "@/lib/cn";
import { CountUp } from "@/components/ui/CountUp";

const COPY = {
  urgent: { overline: "Use first", text: (n) => (n === 1 ? ["item expires in", "the next 2 days"] : ["items expire in", "the next 2 days"]) },
  week: { overline: "Use first", text: (n) => (n === 1 ? ["item expires", "this week"] : ["items expire", "this week"]) },
  fresh: { overline: "All fresh", text: () => ["things expire", "this week"] },
};

// Hero ultramar com recorte. "lg" é a versão do desktop.
export function HomeHero({ hero, size = "md", className }) {
  const lg = size === "lg";
  const copy = COPY[hero.kind];
  const maxChips = lg ? 3 : 2;
  const chips = hero.items.slice(0, maxChips);
  const extra = hero.items.length - chips.length;
  const cookHref = hero.items.length
    ? `/recipes?use=${hero.items.map((i) => i.id).join(",")}`
    : "/recipes";
  const cookLabel = hero.kind === "fresh" ? "Find a recipe" : "Cook with these";

  return (
    <section className={className} aria-label={copy.overline}>
      <div className={cn("relative", lg ? "h-80" : "h-[236px]")}>
        <NotchedShape variant="hero" size={size} initial={lg ? { w: 550, h: 320 } : { w: 350, h: 236 }} />
        <div className={cn("relative text-white", lg ? "p-7" : "p-[22px]")}>
          <p className={cn("font-medium text-powder-200", lg ? "text-base" : "text-sm")}>{copy.overline}</p>
          <div className={cn("flex items-center", lg ? "mt-1 -ml-0.5 gap-5" : "mt-0.5 -ml-0.5 gap-4")}>
            <span
              className={cn(
                "font-semibold",
                lg ? "text-[120px] leading-[130px] tracking-[-0.04em]" : "text-[88px] leading-[96px] tracking-[-0.04em]",
              )}
            >
              <CountUp value={hero.count} />
            </span>
            <p className={cn("font-medium", lg ? "text-[22px] leading-[30px]" : "text-[17px] leading-[23px]")}>
              {copy.text(hero.count)[0]}
              <br />
              {copy.text(hero.count)[1]}
            </p>
          </div>
        </div>
        {chips.length > 0 && (
          <ul className={cn("absolute flex gap-2", lg ? "bottom-7 left-7" : "bottom-[22px] left-[22px]")}>
            {chips.map((i) => (
              <li key={i.id}>
                <Chip variant="onBrand">{i.name}</Chip>
              </li>
            ))}
            {extra > 0 && (
              <li>
                <Chip variant="onBrand">+{extra}</Chip>
              </li>
            )}
          </ul>
        )}
        <CircleButton
          href={cookHref}
          icon={ChefHat}
          size={lg ? 72 : 62}
          tone="brand"
          label={cookLabel}
          className="absolute right-0 bottom-0"
        />
      </div>
      {!lg && (
        <Link href={cookHref} className="mt-2 block pr-12 text-right text-[13px] font-medium text-brand">
          {cookLabel}
        </Link>
      )}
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
      {!lg && (
        <Link href="/add/receipt" className="mt-2 block pr-14 text-right text-[13px] font-medium text-brand">
          Scan receipt
        </Link>
      )}
    </section>
  );
}
