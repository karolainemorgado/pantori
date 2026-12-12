import { cn } from "@/lib/cn";

const VARIANTS = {
  // Sobre o azul do hero: contorno azul pó, texto branco.
  onBrand: "border-powder-300 text-white px-3.5 py-2 md:px-4 md:py-[9px] md:text-sm",
  // Contador cinza: "6 items".
  neutral: "border-neutral-200 text-neutral-600 px-3 py-1.5",
};

export function Chip({ variant = "neutral", children, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border text-[13px] font-medium leading-none whitespace-nowrap",
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
