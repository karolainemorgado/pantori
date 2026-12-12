"use client";

import { useId } from "react";
import { useSize } from "@/lib/useSize";

// Contorno de card com um recorte no canto, onde encaixa um botão redondo.
// corner "br" = recorte embaixo à direita (hero). "tr" = em cima à direita (tile da geladeira).
function notchedPath(w, h, r, nw, nh, corner) {
  const arc = (x, y, sweep = 1) => `A${r} ${r} 0 0 ${sweep} ${x} ${y}`;
  if (corner === "br") {
    return [
      `M0 ${r}`, arc(r, 0), `H${w - r}`, arc(w, r),
      `V${h - nh - r}`, arc(w - r, h - nh),
      `H${w - nw + r}`, arc(w - nw, h - nh + r, 0),
      `V${h - r}`, arc(w - nw - r, h),
      `H${r}`, arc(0, h - r), "Z",
    ].join(" ");
  }
  return [
    `M0 ${r}`, arc(r, 0), `H${w - nw - r}`, arc(w - nw, r),
    `V${nh - r}`, arc(w - nw + r, nh, 0),
    `H${w - r}`, arc(w, nh + r),
    `V${h - r}`, arc(w - r, h),
    `H${r}`, arc(0, h - r), "Z",
  ].join(" ");
}

// Medidas tiradas do Figma (Hero shape · notched e tile Fridge, mobile e desktop).
const SHAPES = {
  hero: {
    md: {
      r: 26, nw: 76, nh: 76, corner: "br", fill: "var(--ultramar-600)",
      circles: (w, h) => [
        { cx: w - 50, cy: 30, r: 150, fill: "var(--ultramar-500)" },
        { cx: w, cy: h - 86, r: 110, fill: "var(--ultramar-400)" },
        { cx: 10, cy: h + 14, r: 100, fill: "var(--ultramar-700)" },
      ],
    },
    lg: {
      r: 28, nw: 84, nh: 84, corner: "br", fill: "var(--ultramar-600)",
      circles: (w, h) => [
        { cx: w - 70, cy: 40, r: 200, fill: "var(--ultramar-500)" },
        { cx: w - 10, cy: h - 110, r: 150, fill: "var(--ultramar-400)" },
        { cx: 10, cy: h + 10, r: 130, fill: "var(--ultramar-700)" },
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

export function NotchedShape({ variant = "hero", size = "md", initial = { w: 350, h: 236 } }) {
  const [ref, { w, h }] = useSize(initial);
  const id = useId();
  const s = SHAPES[variant][size];
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block">
        <clipPath id={id}>
          <path d={notchedPath(w, h, s.r, s.nw, s.nh, s.corner)} />
        </clipPath>
        <g clipPath={`url(#${id})`}>
          <rect width={w} height={h} fill={s.fill} />
          {s.circles(w, h).map((c, i) => (
            <circle key={i} {...c} />
          ))}
        </g>
      </svg>
    </div>
  );
}
