import { cn } from "@/lib/cn";
import { TONE_CLASSES } from "@/lib/expiry";
import { FoodIcon } from "./FoodIcon";

// Quadrado 44 com canto 14, tingido pela validade, com o ícone da categoria.
export function IconTile({ category, tone = "muted", size = "md", className }) {
  const t = TONE_CLASSES[tone];
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center",
        size === "lg" ? "size-16 rounded-[20px]" : "size-11 rounded-tile",
        t.tile,
        t.icon ?? t.text,
        className,
      )}
    >
      <FoodIcon category={category} size={size === "lg" ? 30 : 22} />
    </span>
  );
}
