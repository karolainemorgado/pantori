"use client";

import { useEffect } from "react";

// Abas no estilo Warm: fundo branco e superfícies brancas com borda fina.
// Liga enquanto a tela está montada (uma aba escondida pelo Next desmonta os efeitos).
export function useWhiteTone() {
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.tone = "white";
    return () => {
      delete html.dataset.tone;
    };
  }, []);
}
