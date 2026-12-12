"use client";

import { RotateCcw, Sparkles } from "lucide-react";
import { IS_DEMO } from "@/lib/mode";
import { usePantry } from "@/lib/store/PantryStore";
import { cn } from "@/lib/cn";

// Faixa do modo demo: lembra que os dados ficam no aparelho e permite recomeçar.
export function DemoBanner({ className }) {
  const { actions } = usePantry();
  if (!IS_DEMO) return null;
  return (
    <div className={cn("flex h-11 items-center justify-between gap-3 rounded-full bg-ink pr-1.5 pl-3.5 text-white", className)}>
      <p className="flex min-w-0 items-center gap-1.5 text-xs font-medium">
        <Sparkles size={14} strokeWidth={2} className="shrink-0" aria-hidden />
        <span className="truncate">Demo mode, data stays on this device</span>
      </p>
      <button type="button" onClick={actions.resetDemo} className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 text-xs font-semibold">
        <RotateCcw size={14} strokeWidth={2} aria-hidden /> Reset
      </button>
    </div>
  );
}
