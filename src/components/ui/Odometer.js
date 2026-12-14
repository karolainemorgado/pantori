"use client";

import { useEffect, useState } from "react";

// Número que gira como odômetro de "from" até "value": cada casa passa por todos os dígitos.
// Sem "from" (ou igual a value), só mostra o número.
export function Odometer({ value, from = value, delay = 0, duration = 900 }) {
  const [run, setRun] = useState(false);

  useEffect(() => {
    if (from === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setRun(true));
      return () => cancelAnimationFrame(id);
    }
    const t = setTimeout(() => setRun(true), delay);
    return () => clearTimeout(t);
  }, [from, value, delay]);

  if (from === value) return <span className="tabular-nums">{value}</span>;

  const places = Math.max(String(value).length, String(from).length);
  const cols = Array.from({ length: places }, (_, k) => {
    const p = places - 1 - k; // 0 = unidades
    const a = Math.floor(from / 10 ** p);
    const b = Math.floor(value / 10 ** p);
    // sequência de dígitos que essa casa mostra; muito longa? pula para o fim
    const seq = [];
    const step = a <= b ? 1 : -1;
    for (let n = a; n !== b + step && seq.length < 40; n += step) seq.push(n);
    if (seq.at(-1) !== b) seq.push(b);
    const lead = (n) => n === 0 && p > 0; // zero à esquerda some
    return { p, seq: seq.map((n) => (lead(n) ? "" : String(n % 10))) };
  });

  return (
    <span className="inline-flex tabular-nums" aria-label={String(value)}>
      {cols.map(({ p, seq }) => (
        <span key={p} aria-hidden className="inline-block h-[1lh] overflow-hidden align-top">
          <span
            className="flex flex-col"
            style={{
              transform: `translateY(calc(${run ? -(seq.length - 1) : 0} * 1lh))`,
              transition: run ? `transform ${duration + p * 120}ms cubic-bezier(0.22, 1, 0.36, 1)` : "none",
            }}
          >
            {seq.map((d, n) => (
              <span key={n} className="block h-[1lh] text-center">
                {d || " "}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
