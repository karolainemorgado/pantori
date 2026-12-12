import Link from "next/link";
import { cn } from "@/lib/cn";

const SIZES = {
  44: { box: "size-11", icon: 20 },
  48: { box: "size-12", icon: 20 },
  56: { box: "size-14", icon: 22 },
  62: { box: "size-[62px]", icon: 24 },
  72: { box: "size-[72px]", icon: 28 },
};

const TONES = {
  ink: "text-fg",
  brand: "text-brand",
};

// Botão redondo branco: Settings, abrir local e o botão que fica no encaixe dos cards.
export function CircleButton({ icon: Icon, size = 44, tone = "ink", label, href, className, ...props }) {
  const s = SIZES[size];
  const classes = cn(
    "press flex shrink-0 items-center justify-center rounded-full bg-surface active:bg-surface-muted",
    s.box,
    TONES[tone],
    className,
  );
  const icon = <Icon size={s.icon} strokeWidth={2} aria-hidden />;
  if (href) {
    return (
      <Link href={href} aria-label={label} className={classes} {...props}>
        {icon}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} className={classes} {...props}>
      {icon}
    </button>
  );
}
