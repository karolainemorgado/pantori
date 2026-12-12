"use client";

import { useEffect, useState } from "react";
import { Toast } from "@/components/ui/Toast";
import { usePantry } from "@/lib/store/PantryStore";
import { animate } from "@/lib/motion";

// Mostra o toast com Undo acima da barra (celular) ou no rodapé (desktop).
// Entra subindo e sai descendo; o Undo desfaz com animação.
export function ToastHost() {
  const { toast, undo } = usePantry();
  const [shown, setShown] = useState(toast);
  const [leaving, setLeaving] = useState(false);

  if (toast && toast !== shown) {
    setShown(toast);
    setLeaving(false);
  }
  if (!toast && shown && !leaving) setLeaving(true);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => {
      setShown(null);
      setLeaving(false);
    }, 180);
    return () => clearTimeout(t);
  }, [leaving]);

  if (!shown) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[104px] z-30 px-5 lg:bottom-8 lg:left-[280px]" style={{ viewTransitionName: "toast" }}>
      <div className={`pointer-events-auto mx-auto max-w-xl lg:max-w-md ${leaving ? "toast-out" : "toast-in"}`} key={shown.id}>
        <Toast message={shown.message} onUndo={leaving || shown.noUndo ? undefined : () => animate(undo)} />
      </div>
    </div>
  );
}
