import { cn } from "@/lib/cn";

const STYLES = {
  red: "bg-red-600 text-white",
  amber: "bg-amber-100 text-amber-700",
  muted: "bg-green-100 text-green-700",
};

// Etiqueta de validade. Vencido e hoje em vermelho sólido.
export function ExpiryTag({ tone, children, className }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full px-3 py-1.5 text-[13px] leading-none font-semibold", STYLES[tone], className)}>
      {children}
    </span>
  );
}
