"use client";

import { Undo2 } from "lucide-react";
import { cn } from "@/lib/cn";

// Toast tinta com Undo. Fica alguns segundos depois de qualquer ação rápida.
export function Toast({ message, onUndo, className }) {
  return (
    <div
      role="status"
      className={cn(
        "flex min-h-[52px] items-center justify-between gap-3 rounded-[26px] bg-ink py-1.5 pr-1.5 pl-5 text-sm font-medium text-white shadow-floating",
        className,
      )}
    >
      <span className="line-clamp-2 leading-[18px]">{message}</span>
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-ultramar-800 px-4 font-semibold text-powder-200"
        >
          <Undo2 size={16} strokeWidth={2} aria-hidden />
          Undo
        </button>
      )}
    </div>
  );
}
