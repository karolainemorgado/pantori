"use client";

import { ViewTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, X } from "lucide-react";

// Topo das telas de adicionar: botão redondo (fechar ou voltar) e título no centro.
export function FlowHeader({ title, onBack, back = false, dark = false }) {
  const router = useRouter();
  const Icon = back ? ChevronLeft : X;
  return (
    <header className="relative flex h-11 items-center justify-center">
      <button
        type="button"
        onClick={onBack ?? (() => router.back())}
        aria-label={back ? "Back" : "Close"}
        className={`absolute left-0 flex size-11 items-center justify-center rounded-full ${dark ? "bg-white/10 text-white" : "bg-surface text-fg"}`}
      >
        <Icon size={20} strokeWidth={2} aria-hidden />
      </button>
      <h1 className={`text-base font-semibold ${dark ? "text-white" : "text-fg"}`}>{title}</h1>
    </header>
  );
}

// Moldura das telas de adicionar: coluna de celular, centralizada no desktop.
export function FlowPage({ children, className = "" }) {
  return (
    <Screen>
      <div className={`mx-auto flex min-h-dvh max-w-xl flex-col px-5 pb-8 lg:max-w-[480px] pt-12 lg:pt-16 ${className}`}>
        {children}
      </div>
    </Screen>
  );
}

// Envolve uma tela inteira: entra subindo, sai esmaecendo, e troca de passo com a mesma suavidade.
export function Screen({ children }) {
  return (
    <ViewTransition enter="flow" exit="flow" update="flow" default="none">
      {children}
    </ViewTransition>
  );
}
