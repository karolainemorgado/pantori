"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

const CLOSE_MS = 240;

// Sheet que sobe de baixo no celular (canto 32, alça) e vira modal centralizado no desktop.
// Ao fechar, continua na tela o tempo da animação de saída, com o último conteúdo.
export function Sheet({ open, onClose, children, label, className, desktop = "modal" }) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const [kept, setKept] = useState({ children, label });

  if (open && (!mounted || closing)) {
    setMounted(true);
    setClosing(false);
  }
  if (!open && mounted && !closing) setClosing(true);
  if (open && (kept.children !== children || kept.label !== label)) setKept({ children, label });

  useEffect(() => {
    if (!closing) return;
    const t = setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, CLOSE_MS);
    return () => clearTimeout(t);
  }, [closing]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;
  const closingAttr = closing ? "" : undefined;
  return (
    <div
      className={cn(
        "fixed inset-0 z-40 flex items-end justify-center",
        desktop === "modal" && "lg:items-center",
        desktop === "none" && "lg:hidden",
        closing && "pointer-events-none",
      )}
      role="dialog"
      aria-modal="true"
      aria-label={kept.label}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        data-closing={closingAttr}
        className="sheet-scrim absolute inset-0 cursor-default bg-ultramar-900/45"
      />
      <div
        data-closing={closingAttr}
        data-modal={desktop === "modal" ? "" : undefined}
        className={cn(
          "sheet-panel relative flex max-h-[92dvh] w-full max-w-xl flex-col items-center gap-5 overflow-y-auto rounded-t-[32px] bg-surface px-6 pt-3 pb-9",
          "lg:max-w-[480px] lg:rounded-[32px] lg:pt-8 lg:pb-8",
          className,
        )}
      >
        <span aria-hidden className="h-[5px] w-10 shrink-0 rounded-[3px] bg-neutral-200 lg:hidden" />
        {kept.children}
      </div>
    </div>
  );
}
