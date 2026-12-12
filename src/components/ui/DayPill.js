import { cn } from "@/lib/cn";
import { TONE_CLASSES } from "@/lib/expiry";

// Dia da faixa "This week". O dia escolhido fica em ultramar; hoje, quando não está escolhido, ganha um contorno.
// Os pontos embaixo são os itens que vencem no dia. Com onClick vira botão.
export function DayPill({ day, weekday, today = false, selected, dots = [], size = "md", onClick, className, ...rest }) {
  const lg = size === "lg";
  const active = selected ?? today;
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn("press flex flex-col items-center rounded-[30px]", onClick && "cursor-pointer", className)}
      aria-current={today ? "date" : undefined}
      aria-pressed={onClick ? active : undefined}
      {...rest}
    >
      <span
        className={cn(
          "flex flex-col items-center justify-center transition-colors duration-200",
          lg ? "h-[90px] w-[60px] gap-1.5 rounded-[30px]" : "h-16 w-[42px] gap-0.5 rounded-[21px]",
          active ? "bg-brand" : "bg-canvas",
          !active && today && "shadow-[inset_0_0_0_1.5px_var(--color-brand)]",
        )}
      >
        <span className={cn("font-semibold leading-tight", lg ? "text-[22px]" : "text-base", active ? "text-white" : "text-fg")}>
          {day}
        </span>
        <span className={cn("font-medium leading-tight", lg ? "text-[13px]" : "text-[11px]", active ? "text-powder-200" : "text-neutral-500")}>
          {weekday}
        </span>
      </span>
      <span className={cn("flex", lg ? "mt-4 h-2 gap-[3px]" : "mt-2.5 h-1.5 gap-[3px]")}>
        {dots.map((tone, i) => (
          <span key={i} className={cn("rounded-full", lg ? "size-2" : "size-1.5", TONE_CLASSES[tone].dot)} />
        ))}
      </span>
    </Tag>
  );
}
