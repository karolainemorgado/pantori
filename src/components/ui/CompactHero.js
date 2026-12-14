import { NotchedShape } from "./NotchedShape";
import { CountUp } from "./CountUp";
import { cn } from "@/lib/cn";

// Hero · Compact (Pantry e List no estilo Warm): faixa baixa azul com a mesma curva do hero,
// um rótulo, o número grande e duas palavras ao lado.
export function CompactHero({ label, count, lines, className }) {
  return (
    <section className={cn("relative mt-6 h-32 text-white", className)} aria-label={label}>
      <NotchedShape variant="compact" initial={{ w: 350, h: 128 }} />
      <div className="relative px-[22px] pt-[18px]">
        <p className="text-sm font-medium text-powder-200">{label}</p>
        <div className="mt-1 flex items-center gap-3">
          <span className="text-[44px] leading-[52px] font-semibold tracking-[-0.03em]">
            <CountUp value={count} />
          </span>
          <p className="text-base leading-5 font-medium">
            {lines[0]}
            <br />
            {lines[1]}
          </p>
        </div>
      </div>
    </section>
  );
}
