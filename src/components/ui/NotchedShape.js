"use client";

import { useEffect, useId } from "react";
import { useSize } from "@/lib/useSize";

// Contorno de card com um recorte no canto, onde encaixa um botão redondo.
// corner "br" = recorte embaixo à direita (hero). "tr" = em cima à direita (tile da geladeira).
// corner "none" = sem recorte. "bump" = o topo sobe numa curva suave perto da direita
// (estilo Warm, onde fica a foto da comida); a forma passa da caixa em bump.h px para cima.
function notchedPath(w, h, r, nw, nh, corner, bump) {
  const arc = (x, y, sweep = 1) => `A${r} ${r} 0 0 ${sweep} ${x} ${y}`;
  let top;
  if (bump) {
    const { h: B, s } = bump;
    const k = 36 * s;
    // onde a subida começa, os dois pontos de controle e onde ela chega no alto (distância da direita)
    const [x0, x1, x2, x3] = bump.xs ?? [214 * s, 174 * s, 162 * s, 114 * s];
    top = [
      `M0 ${r}`, arc(r, 0), `H${w - x0}`,
      `C${w - x1} 0 ${w - x2} ${-B} ${w - x3} ${-B}`,
      `H${w - k}`, `C${w - k * 0.4478} ${-B} ${w} ${-B + k * 0.3856} ${w} ${-B + k}`,
    ];
  } else {
    top = [`M0 ${r}`, arc(r, 0), `H${w - r}`, arc(w, r)];
  }
  if (corner === "br") {
    return [
      ...top,
      `V${h - nh - r}`, arc(w - r, h - nh),
      `H${w - nw + r}`, arc(w - nw, h - nh + r, 0),
      `V${h - r}`, arc(w - nw - r, h),
      `H${r}`, arc(0, h - r), "Z",
    ].join(" ");
  }
  if (corner === "none") {
    return [...top, `V${h - r}`, arc(w - r, h), `H${r}`, arc(0, h - r), "Z"].join(" ");
  }
  return [
    `M0 ${r}`, arc(r, 0), `H${w - nw - r}`, arc(w - nw, r),
    `V${nh - r}`, arc(w - nw + r, nh, 0),
    `H${w - r}`, arc(w, nh + r),
    `V${h - r}`, arc(w - r, h),
    `H${r}`, arc(0, h - r), "Z",
  ].join(" ");
}

// Medidas tiradas do Figma (Home · Warm, Recipes · Warm, Hero · Compact e tile da Pantry).
const SHAPES = {
  hero: {
    md: {
      r: 26, nw: 76, nh: 76, corner: "br", fill: "var(--ultramar-600)", bump: { h: 30, s: 1 },
      flat: (w, h) => [
        { cx: w - 50, cy: 30, r: 150, fill: "var(--ultramar-500)" },
        { cx: w, cy: h - 86, r: 110, fill: "var(--ultramar-400)" },
        { cx: 10, cy: h + 14, r: 100, fill: "var(--ultramar-700)" },
      ],
      circles: (w, h) => [
        { cx: w - 104, cy: 36, r: 70, fill: "var(--ultramar-400)" },
        { cx: w - 5, cy: h - 21, r: 95, fill: "var(--ultramar-500)" },
        { cx: 10, cy: h + 14, r: 100, fill: "var(--ultramar-700)" },
      ],
    },
    lg: {
      r: 28, nw: 84, nh: 84, corner: "br", fill: "var(--ultramar-600)", bump: { h: 40, s: 1.4 },
      flat: (w, h) => [
        { cx: w - 70, cy: 40, r: 200, fill: "var(--ultramar-500)" },
        { cx: w - 10, cy: h - 110, r: 150, fill: "var(--ultramar-400)" },
        { cx: 10, cy: h + 10, r: 130, fill: "var(--ultramar-700)" },
      ],
      circles: (w, h) => [
        { cx: w - 146, cy: 50, r: 98, fill: "var(--ultramar-400)" },
        { cx: w - 7, cy: h - 30, r: 133, fill: "var(--ultramar-500)" },
        { cx: 10, cy: h + 10, r: 130, fill: "var(--ultramar-700)" },
      ],
    },
  },
  // Hero largo do desktop (Recipes): a subida é mais longa e o círculo claro fica sob a foto.
  wide: {
    lg: {
      r: 28, nw: 84, nh: 84, corner: "br", fill: "var(--ultramar-600)", bump: { h: 40, s: 1.4, xs: [420, 360, 350, 280] },
      circles: (w, h) => [
        { cx: w - 60, cy: h - 10, r: 120, fill: "var(--ultramar-500)" },
        { cx: 0, cy: h + 20, r: 140, fill: "var(--ultramar-700)" },
        { cx: w - 230, cy: 105, r: 135, fill: "var(--ultramar-400)" },
      ],
    },
  },
  compact: {
    md: {
      r: 24, nw: 0, nh: 0, corner: "none", fill: "var(--ultramar-600)", bump: { h: 24, s: 0.8 },
      circles: (w, h) => [
        { cx: w - 54, cy: 10, r: 60, fill: "var(--ultramar-400)" },
        { cx: w + 11, cy: h + 17, r: 75, fill: "var(--ultramar-500)" },
        { cx: 9, cy: h + 11, r: 65, fill: "var(--ultramar-700)" },
      ],
    },
    lg: {
      r: 28, nw: 0, nh: 0, corner: "none", fill: "var(--ultramar-600)", bump: { h: 30, s: 1 },
      circles: (w, h) => [
        { cx: w - 80, cy: 14, r: 80, fill: "var(--ultramar-400)" },
        { cx: w + 10, cy: h + 20, r: 100, fill: "var(--ultramar-500)" },
        { cx: 10, cy: h + 14, r: 85, fill: "var(--ultramar-700)" },
      ],
    },
  },
  fridge: {
    md: {
      r: 26, nw: 56, nh: 56, corner: "tr", fill: "var(--powder-100)",
      circles: (w, h) => [
        { cx: 45, cy: h, r: 55, fill: "var(--powder-200)" },
        { cx: w - 34, cy: h - 22, r: 40, fill: "var(--powder-300)" },
      ],
    },
    lg: {
      r: 28, nw: 64, nh: 64, corner: "tr", fill: "var(--powder-100)",
      circles: (w, h) => [
        { cx: 65, cy: h, r: 85, fill: "var(--powder-200)" },
        { cx: w - 50, cy: h - 45, r: 65, fill: "var(--powder-300)" },
      ],
    },
  },
};

// "Bentô que respira": cada círculo flutua devagar (CSS .breathe-N) e, ao rolar
// a página, se desloca num ritmo próprio (parallax). Quem pede menos movimento
// no sistema vê tudo parado (globals.css e o teste de matchMedia abaixo).
const PARALLAX = [0.06, -0.04, 0.09];
const MAX_SHIFT = 18;

function useScrollParallax(ref, enabled) {
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      // 0 quando o card está no topo da tela; cresce conforme ele sobe ou desce
      const d = box.top - 80;
      PARALLAX.forEach((f, i) => {
        const v = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, -d * f));
        el.style.setProperty(`--par-${i}`, `${v.toFixed(1)}px`);
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [ref, enabled]);
}

// bump: a subida no topo (estilo Warm). O hero só sobe quando pedido (Home e Recipes);
// nos fluxos (scan, detalhe, convite) ele continua reto. O compact sempre sobe.
export function NotchedShape({ variant = "hero", size = "md", initial = { w: 350, h: 236 }, still = false, bump }) {
  const [ref, { w, h }] = useSize(initial);
  const id = useId();
  const s = SHAPES[variant][size];
  const curve = (bump ?? (variant === "compact" || variant === "wide")) ? s.bump : null;
  const B = curve ? curve.h : 0;
  useScrollParallax(ref, !still);
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0"
    >
      <svg width={w} height={h + B} viewBox={`0 ${-B} ${w} ${h + B}`} className="block overflow-visible" style={{ marginTop: -B }}>
        <clipPath id={id}>
          <path d={notchedPath(w, h, s.r, s.nw, s.nh, s.corner, curve)} />
        </clipPath>
        <g clipPath={`url(#${id})`}>
          <rect y={-B} width={w} height={h + B} fill={s.fill} />
          {(!curve && s.flat ? s.flat : s.circles)(w, h).map((c, i) => (
            <g key={i} style={{ transform: `translateY(var(--par-${i}, 0px))` }}>
              <circle {...c} className={still ? undefined : `breathe breathe-${i}`} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
