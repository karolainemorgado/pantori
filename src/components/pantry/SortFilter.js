"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FilterChip } from "@/components/ui/FilterChip";
import { OptionRow } from "@/components/ui/OptionRow";
import { cn } from "@/lib/cn";
import { CATEGORY_GROUPS, SHOW_ONLY, SORTS } from "@/lib/pantrySort";

const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

// Conteúdo de "Sort and filter": sheet no celular, painel à direita no desktop.
// Muda na hora (a lista atrás já reage); "Show N items" só fecha.
export function SortFilterContent({ sort, setSort, show, setShow, cats, setCats, catCounts, resultCount, onClose, panel }) {
  const active = show.length + cats.length;
  return (
    <div className={cn("flex w-full flex-col", panel ? "gap-6" : "gap-5")}>
      <div className="flex items-center justify-between">
        <h2 className={cn("font-semibold tracking-[-0.01em]", panel ? "text-xl" : "text-[22px]")}>Sort and filter</h2>
        {panel ? (
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-10 items-center justify-center rounded-full bg-canvas text-fg">
            <X size={18} strokeWidth={2} aria-hidden />
          </button>
        ) : (
          active > 0 && (
            <button type="button" onClick={() => { setShow([]); setCats([]); }} className="text-sm font-semibold text-brand">
              Clear all
            </button>
          )
        )}
      </div>

      <section>
        <h3 className="mb-1.5 text-[13px] font-medium text-neutral-500">Sort by</h3>
        <div role="radiogroup" aria-label="Sort by" className="-mx-1 flex flex-col">
          {SORTS.map((s) => (
            <OptionRow key={s.id} label={s.label} hint={s.hint} selected={sort === s.id} onClick={() => setSort(s.id)} />
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2.5 text-[13px] font-medium text-neutral-500">Show only</h3>
        <div className="flex flex-wrap gap-1.5">
          {SHOW_ONLY.map((s) => (
            <FilterChip key={s.id} label={s.label} active={show.includes(s.id)} onClick={() => setShow(toggle(show, s.id))} className={cn("font-medium", !show.includes(s.id) && "bg-surface-muted")} />
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2.5 text-[13px] font-medium text-neutral-500">Category</h3>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_GROUPS.filter((g) => catCounts[g.id] > 0 || cats.includes(g.id)).map((g) => (
            <FilterChip
              key={g.id}
              label={g.label}
              count={catCounts[g.id] ?? 0}
              active={cats.includes(g.id)}
              onClick={() => setCats(toggle(cats, g.id))}
              className={cn("font-medium", !cats.includes(g.id) && "bg-surface-muted")}
            />
          ))}
        </div>
      </section>

      <div className={cn("flex gap-2.5", panel && "mt-auto")}>
        {panel && active > 0 && (
          <Button variant="secondary" onClick={() => { setShow([]); setCats([]); }} className="bg-canvas">
            Clear all
          </Button>
        )}
        <Button onClick={onClose}>
          Show {resultCount} {resultCount === 1 ? "item" : "items"}
        </Button>
      </div>
    </div>
  );
}
