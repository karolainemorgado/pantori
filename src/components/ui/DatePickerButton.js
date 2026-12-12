"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/cn";

const toInput = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromInput = (v) => {
  const [y, m, d] = v.split("-").map(Number);
  return new Date(y, m - 1, d);
};

// Botão que abre o calendário nativo do aparelho (showPicker). No navegador que não abre o calendário
// por código, mostra o campo de data visível para digitar.
export function DatePickerButton({ value, onChange, className, label = "Expiry date", children }) {
  const input = useRef(null);
  const [inline, setInline] = useState(false);

  function open() {
    const el = input.current;
    try {
      if (typeof el.showPicker !== "function") throw new Error("no picker");
      el.showPicker();
    } catch {
      setInline(true);
      requestAnimationFrame(() => input.current?.focus());
    }
  }

  return (
    <span className="relative block">
      {!inline && (
        <button type="button" onClick={open} aria-label={label} className={cn("press", className)}>
          {children}
        </button>
      )}
      <input
        ref={input}
        type="date"
        aria-label={label}
        tabIndex={inline ? 0 : -1}
        value={toInput(value)}
        onChange={(e) => e.target.value && onChange(fromInput(e.target.value))}
        onBlur={() => setInline(false)}
        className={
          inline
            ? "h-14 w-full rounded-[18px] border-2 border-brand bg-surface px-4 text-base font-medium text-fg outline-none"
            : "pointer-events-none absolute bottom-0 left-0 h-px w-px opacity-0"
        }
      />
    </span>
  );
}
