import Link from "next/link";
import { cn } from "@/lib/cn";

const TONES = {
  ink: { box: "bg-ink text-white", icon: "text-powder-200", detail: "text-powder-200", shape: "bg-white/8" },
  brand: { box: "bg-brand-subtle text-fg", icon: "text-ultramar-700", detail: "text-neutral-600", shape: "bg-powder-100" },
};

// Atalho bentô da Home (Shopping list, Recipes).
export function ShortcutTile({ href, icon: Icon, title, detail, tone = "ink", size = "md", className }) {
  const t = TONES[tone];
  const lg = size === "lg";
  return (
    <Link
      href={href}
      className={cn("press relative flex flex-col justify-between overflow-hidden", t.box, lg ? "h-[150px] rounded-card p-6" : "h-[118px] rounded-block p-[18px]", className)}
    >
      <span aria-hidden className={cn("absolute -right-8 -bottom-14 size-32 rounded-full", t.shape)} />
      <Icon size={lg ? 24 : 22} strokeWidth={2} className={cn("relative", t.icon)} aria-hidden />
      <span className="relative leading-tight">
        <span className={cn("block font-semibold", lg ? "text-xl" : "text-[17px]")}>{title}</span>
        <span className={cn("mt-1 block", lg ? "text-sm" : "text-[13px]", t.detail)}>{detail}</span>
      </span>
    </Link>
  );
}
