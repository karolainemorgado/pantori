"use client";

import { useEffect, useRef } from "react";
import { CATEGORY_ICONS } from "@/components/ui/FoodIcon";

// Depois do scan, os itens novos saem do botão de scan do hero e caem no local certo
// (Fridge, Pantry, Freezer). Cada tile dá um pulinho quando recebe um item.
// O ReceiptFlow deixa a lista em sessionStorage; a Home lê uma vez e apaga.

const KEY = "pantori:arrivals";
export const ARRIVAL = { start: 450, gap: 110, flight: 900, max: 10 };

export function saveArrivals(items, before) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ before, items: items.map(({ name, category, place }) => ({ name, category, place })) }));
  } catch {}
}

export function takeArrivals() {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearArrivals() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}

// Quando o item k pousa (ms desde que a Home abriu).
export const landAt = (k) => ARRIVAL.start + Math.min(k, ARRIVAL.max - 1) * ARRIVAL.gap + ARRIVAL.flight;

const visible = (sel) => [...document.querySelectorAll(sel)].find((el) => el.offsetParent !== null);

// Pontos de uma curva (sobe e cai), para o keyframe.
function arc(a, b, lift, steps = 14) {
  const c = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - lift };
  return Array.from({ length: steps + 1 }, (_, n) => {
    const t = n / steps;
    const u = 1 - t;
    return { t, x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
  });
}

export function Arrivals({ items }) {
  const layer = useRef(null);
  const shown = items.slice(0, ARRIVAL.max);
  const extra = items.length - shown.length;

  useEffect(() => {
    clearArrivals();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const chips = [...(layer.current?.children ?? [])];
    const source = visible("[data-arrival-source]");
    if (!source || !chips.length) return;
    const s = source.getBoundingClientRect();
    const from = { x: s.left + s.width / 2, y: s.top + s.height / 2 };
    const anims = [];
    chips.forEach((chip, k) => {
      const place = chip.dataset.place;
      const tile = visible(`[data-place-target="${place}"]`);
      if (!tile) return;
      const r = tile.getBoundingClientRect();
      const w = chip.offsetWidth;
      const h = chip.offsetHeight;
      const to = { x: r.left + r.width * (0.35 + ((k * 37) % 30) / 100), y: r.top + r.height * 0.55 };
      const pts = arc(from, to, 90 + (k % 3) * 30);
      const tilt = (k % 2 ? 1 : -1) * (6 + (k % 4) * 3);
      const frames = pts.map(({ t, x, y }) => ({
        offset: t,
        transform: `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${tilt * t}deg) scale(${t < 0.15 ? 0.6 + t * 2.6 : 1 - Math.max(0, t - 0.7) * 1.6})`,
        opacity: t < 0.1 ? t * 10 : t > 0.9 ? (1 - t) * 10 : 1,
      }));
      const delay = ARRIVAL.start + k * ARRIVAL.gap;
      const a = chip.animate(frames, { duration: ARRIVAL.flight, delay, easing: "cubic-bezier(0.45, 0, 0.55, 1)", fill: "both" });
      a.onfinish = () => {
        tile.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.045) translateY(3px)" }, { transform: "scale(1)" }],
          { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
      };
      anims.push(a);
    });
    // o botão de scan "solta" os itens
    anims.push(
      source.animate([{ transform: "scale(1)" }, { transform: "scale(0.9)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], {
        duration: 420,
        delay: ARRIVAL.start - 120,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      }),
    );
    return () => anims.forEach((a) => a.cancel());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={layer} aria-hidden className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {shown.map((i, k) => {
        const Icon = CATEGORY_ICONS[i.category] ?? CATEGORY_ICONS.other;
        const label = k === shown.length - 1 && extra > 0 ? `${i.name} +${extra}` : i.name;
        return (
          <span
            key={k}
            data-place={i.place}
            className="absolute top-0 left-0 inline-flex items-center gap-1.5 rounded-full bg-surface py-1.5 pr-3 pl-1.5 text-[13px] font-semibold whitespace-nowrap text-fg opacity-0 shadow-floating"
          >
            <span className="flex size-6 items-center justify-center rounded-full bg-powder-50 text-ultramar-700">
              <Icon size={14} strokeWidth={2} />
            </span>
            {label}
          </span>
        );
      })}
    </div>
  );
}
