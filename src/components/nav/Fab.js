"use client";

import { Plus, ScanLine } from "lucide-react";
import { cn } from "@/lib/cn";

const TYPES = {
  add: { icon: Plus, label: "Add items" },
  scan: { icon: ScanLine, label: "Scan receipt" },
};

// Botão flutuante ao lado da barra. "scan" é a ação da aba List.
export function Fab({ type = "add", className, ...props }) {
  const { icon: Icon, label } = TYPES[type];
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "press flex size-16 shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-floating active:bg-brand-pressed",
        className,
      )}
      {...props}
    >
      <Icon size={26} strokeWidth={2} aria-hidden />
    </button>
  );
}
