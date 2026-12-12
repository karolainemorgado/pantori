import { flushSync } from "react-dom";

// Anima uma mudança dentro da mesma tela (itens que saem, entram ou mudam de lugar).
// Usa a View Transitions API do navegador; sem suporte, ou com "reduzir movimento", só aplica a mudança.
// Só as linhas marcadas com .vt-row e --vt ganham nome durante a animação (veja globals.css).
export function animate(fn) {
  if (
    typeof document === "undefined" ||
    !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    fn();
    return;
  }
  const root = document.documentElement;
  root.dataset.vt = "local";
  const t = document.startViewTransition(() => flushSync(fn));
  t.finished.finally(() => delete root.dataset.vt);
}

// Depois que um sheet desce, aplica a mudança com animação.
export function afterSheet(fn) {
  setTimeout(() => animate(fn), 200);
}

// Nome único por linha, para a animação saber quem é quem.
export const rowStyle = (id) => ({ "--vt": `row-${String(id).replace(/[^a-zA-Z0-9_-]/g, "")}` });
