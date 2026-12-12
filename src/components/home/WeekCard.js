"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Chip } from "@/components/ui/Chip";
import { DayPill } from "@/components/ui/DayPill";
import { cn } from "@/lib/cn";
import { TONE_CLASSES } from "@/lib/expiry";

const dayLabel = (d) => {
  const md = d.date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  if (d.offset === 0) return `Today, ${md}`;
  if (d.offset === 1) return `Tomorrow, ${md}`;
  return `${d.date.toLocaleDateString("en-US", { weekday: "long" })}, ${md}`;
};

// Cabeçalho e itens do dia escolhido (lista no celular, balão no desktop).
function DayItems({ d }) {
  const n = d.items.length;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[15px] font-semibold text-fg">{dayLabel(d)}</p>
        {n > 0 && (
          <p className="text-[13px] text-neutral-500">
            {n} {n === 1 ? "item expires" : "items expire"}
          </p>
        )}
      </div>
      {n === 0 ? (
        <p className="mt-2 text-sm text-neutral-500">Nothing expires this day.</p>
      ) : (
        <ul className="mt-1">
          {d.items.map((i) => (
            <li key={i.id}>
              <Link href={`/pantry?item=${i.id}`} className="press flex h-9 items-center gap-2.5 rounded-lg">
                <span className={cn("size-2 shrink-0 rounded-full", TONE_CLASSES[i.tone].dot)} />
                <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-fg">{i.name}</span>
                <span className="text-[13px] text-neutral-500">{i.place}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// "This week": hoje e os 6 dias seguintes. Tocar num dia mostra o que vence nele.
export function WeekCard({ strip, count, size = "md", className }) {
  const lg = size === "lg";
  // Celular: sempre há um dia aberto (hoje, de início). Desktop: balão só depois do clique.
  const [selected, setSelected] = useState(lg ? null : 0);
  const listRef = useRef(null);

  useEffect(() => {
    if (!lg || selected === null) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !listRef.current?.contains(e.target)) setSelected(null);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [lg, selected]);

  const pick = (n) => setSelected((cur) => (lg && cur === n ? null : n));
  const current = selected === null ? null : strip[selected];

  return (
    <section className={cn("rounded-card bg-surface", lg ? "flex flex-col p-7" : "p-5", className)}>
      <div className="flex items-center justify-between">
        <h2 className={cn("font-semibold tracking-[-0.01em]", lg ? "text-[22px]" : "text-xl")}>This week</h2>
        <Chip>
          {count} {count === 1 ? "item" : "items"}
        </Chip>
      </div>
      <ol ref={listRef} className={cn("flex justify-between", lg ? "mt-6" : "mt-[18px]")}>
        {strip.map((d, n) => (
          <li key={d.day} className="relative">
            <DayPill
              day={d.day}
              weekday={d.weekday}
              today={d.today}
              selected={selected === null ? undefined : selected === n}
              dots={d.dots}
              size={size}
              onClick={() => pick(n)}
              aria-label={`${dayLabel(d)}: ${d.items.length} ${d.items.length === 1 ? "item expires" : "items expire"}`}
            />
            {lg && selected === n && (
              <div
                role="dialog"
                aria-label={dayLabel(d)}
                className={cn(
                  "enter-rise absolute top-full z-10 mt-3 w-[280px] rounded-[20px] bg-surface px-[18px] py-4 shadow-[0_12px_32px_rgba(20,32,92,0.14)]",
                  n < 2 ? "left-0" : n > 4 ? "right-0" : "left-1/2 -translate-x-1/2",
                )}
              >
                <DayItems d={d} />
                <Link href="/pantry" className="mt-2.5 inline-block text-sm font-medium text-brand">
                  See in Pantry
                </Link>
              </div>
            )}
          </li>
        ))}
      </ol>
      {lg && (
        <div className="mt-auto flex gap-4 text-[13px] text-neutral-600">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-red-600" /> Expired or today
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-amber-600" /> This week
          </span>
        </div>
      )}
      {!lg && current && (
        <div className="mt-4 border-t border-neutral-100 pt-4">
          <DayItems d={current} />
        </div>
      )}
    </section>
  );
}
