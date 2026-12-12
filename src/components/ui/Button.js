import { cn } from "@/lib/cn";

const VARIANTS = {
  primary: "bg-brand text-white active:bg-brand-pressed",
  secondary: "bg-surface text-fg active:bg-surface-muted",
};

// Botão pílula v4: 52 de altura, canto 26. Primary (ultramar) e Secondary (branco).
export function Button({
  variant = "primary",
  icon: Icon,
  children,
  className,
  as: Tag = "button",
  ...props
}) {
  return (
    <Tag
      className={cn(
        "press inline-flex h-13 w-full items-center justify-center gap-2 rounded-full px-6 text-base font-semibold",
        "disabled:bg-neutral-200 disabled:text-fg-disabled",
        VARIANTS[variant],
        className,
      )}
      {...(Tag === "button" && !props.type ? { type: "button" } : {})}
      {...props}
    >
      {Icon && <Icon size={20} strokeWidth={2} aria-hidden />}
      {children}
    </Tag>
  );
}
