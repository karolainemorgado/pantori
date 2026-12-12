"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { EmptyShapes } from "@/components/ui/EmptyShapes";
import { FilterChip } from "@/components/ui/FilterChip";
import { PantryRow } from "@/components/ui/ItemRow";
import { afterSheet, animate, rowStyle } from "@/lib/motion";
import { SearchField } from "@/components/ui/SearchField";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { daysUntil, expiryLabel, toneFor } from "@/lib/expiry";
import { itemDetail, PLACE_LABEL } from "@/lib/format";
import { usePantry } from "@/lib/store/PantryStore";
import { DeleteSheet, FinishedSheet } from "./ActionSheets";
import { ItemDetailPanel, ItemDetailSheetContent } from "./ItemDetail";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "fridge", label: "Fridge" },
  { id: "pantry", label: "Pantry" },
  { id: "freezer", label: "Freezer" },
];

export function PantryScreen() {
  const params = useSearchParams();
  const router = useRouter();
  const { items, today, ready, settings, actions } = usePantry();

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [place, setPlace] = useState(params.get("place") ?? "all");
  const [selectedId, setSelectedId] = useState(params.get("item"));
  const [sort, setSort] = useState("soonest");
  const [finishing, setFinishing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const counts = useMemo(() => {
    const c = { all: items.length };
    for (const f of FILTERS.slice(1)) c[f.id] = items.filter((i) => i.place === f.id).length;
    return c;
  }, [items]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((i) => (place === "all" || i.place === place) && (!q || i.name.toLowerCase().includes(q)));
    return list.sort(sort === "soonest" ? (a, b) => a.expiresOn - b.expiresOn : (a, b) => b.addedOn - a.addedOn);
  }, [items, place, query, sort]);

  const groups = useMemo(() => {
    if (sort !== "soonest") return [{ title: "Recently added", items: visible }];
    const d = (i) => daysUntil(i.expiresOn, today);
    return [
      { title: "Expired", items: visible.filter((i) => d(i) < 0) },
      { title: "Use first", items: visible.filter((i) => d(i) >= 0 && d(i) <= 7) },
      { title: "Later", items: visible.filter((i) => d(i) > 7) },
    ].filter((g) => g.items.length > 0);
  }, [visible, sort, today]);

  const selected = items.find((i) => i.id === selectedId) ?? null;

  if (!ready) return null;

  const close = () => setSelectedId(null);
  const onAction = (key) => {
    const item = selected;
    close();
    if (key === "used") afterSheet(() => actions.usedSome(item.id));
    if (key === "thrown") afterSheet(() => actions.throwAway(item.id));
    if (key === "finished") {
      if (settings.alwaysAddFinished) afterSheet(() => actions.finish(item.id, { addToList: true }));
      else setFinishing(item);
    }
  };

  const term = query.trim();
  const header = (
    <>
      <div className="flex items-center justify-between">
        <div className="leading-tight">
          <h1 className="text-[30px] font-semibold tracking-[-0.02em] lg:text-[40px]">Pantry</h1>
          <p className="mt-0.5 text-sm font-medium text-neutral-500">
            {items.length} {items.length === 1 ? "item" : "items"} · {sort === "soonest" ? "soonest first" : "recently added first"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBox query={query} setQuery={setQuery} className="hidden w-[300px] lg:flex" />
          <button
            type="button"
            onClick={() => animate(() => setSort((s) => (s === "soonest" ? "newest" : "soonest")))}
            aria-label={sort === "soonest" ? "Sort by recently added" : "Sort by soonest to expire"}
            className="flex size-11 items-center justify-center rounded-full bg-surface text-fg lg:size-13"
          >
            <ArrowUpDown size={20} strokeWidth={2} aria-hidden />
          </button>
        </div>
      </div>
      <SearchBox query={query} setQuery={setQuery} className="mt-6 lg:hidden" />
      <div className="mt-6 flex gap-1.5 overflow-x-auto lg:mt-7">
        {FILTERS.map((f) => (
          <FilterChip key={f.id} label={f.label} count={counts[f.id]} active={place === f.id} onClick={() => animate(() => setPlace(f.id))} className="font-medium whitespace-nowrap" />
        ))}
      </div>
    </>
  );

  let body;
  if (items.length === 0) {
    body = (
      <EmptyState
        title={<>Nothing in the<br />pantry yet</>}
        text="Scan your last receipt to fill it in seconds, or add things one by one."
      >
        <Button as={Link} href="/add/receipt">Scan receipt</Button>
        <Button as={Link} href="/add/manual" variant="secondary">Add manually</Button>
      </EmptyState>
    );
  } else if (visible.length === 0 && term) {
    body = (
      <EmptyState title={<>No {term}<br />at home</>} text="Nobody in the house has added it to the pantry.">
        <Button onClick={() => actions.addToList(term)}>Add to shopping list</Button>
        <Button as={Link} href={`/add/manual?name=${encodeURIComponent(term)}`} variant="secondary">
          Add to pantry instead
        </Button>
      </EmptyState>
    );
  } else if (visible.length === 0) {
    body = (
      <EmptyState
        title={<>Nothing in the<br />{PLACE_LABEL[place]?.toLowerCase()}</>}
        text={`Items you put in the ${PLACE_LABEL[place]?.toLowerCase()} show up here, soonest first.`}
      />
    );
  } else {
    body = (
      <div className="mt-6 space-y-6 lg:mt-7">
        {groups.map((g) => (
          <section key={g.title} className="space-y-3">
            <h2 className="vt-row flex w-fit items-center gap-2 text-xl font-semibold tracking-[-0.01em]" style={rowStyle(`sec-${g.title}`)}>
              {g.title}
              <Chip className="px-2.5 py-[3px]">{g.items.length}</Chip>
            </h2>
            <ul className="vt-row overflow-hidden rounded-card bg-surface py-1.5" style={rowStyle(`box-${g.title}`)}>
              {g.items.map((i, n) => (
                <li key={i.id} className={cn("vt-row bg-surface", n > 0 && "border-t border-neutral-100")} style={rowStyle(i.id)}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(i.id)}
                    className={cn(
                      "block w-full text-left",
                      selectedId === i.id && "lg:mx-1.5 lg:w-[calc(100%-12px)] lg:rounded-[18px] lg:bg-powder-50 lg:outline lg:outline-powder-300",
                    )}
                  >
                    <PantryRow
                      name={i.name}
                      category={i.category}
                      detail={itemDetail(i)}
                      expiry={expiryLabel(i.expiresOn, today)}
                      tone={toneFor(i.expiresOn, today)}
                      estimated={i.estimated}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className="lg:flex lg:gap-5">
      <div className="mx-auto max-w-xl min-w-0 flex-1 px-5 pt-14 pb-32 lg:mx-0 lg:max-w-none lg:px-0 lg:pt-5 lg:pb-10">
        {header}
        {body}
      </div>

      {selected && (
        <div className="hidden lg:block">
          <ItemDetailPanel
            item={selected}
            today={today}
            onAction={onAction}
            onDelete={() => setDeleting(selected)}
            onClose={close}
            onEdit={() => router.push(`/add/manual?edit=${selected.id}`)}
          />
        </div>
      )}

      <Sheet open={!!selected} onClose={close} label={selected?.name} desktop="none">
        {selected && (
          <ItemDetailSheetContent
            item={selected}
            today={today}
            onAction={onAction}
            onDelete={() => {
              const item = selected;
              close();
              setTimeout(() => setDeleting(item), 260);
            }} onEdit={() => router.push(`/add/manual?edit=${selected.id}`)} />
        )}
      </Sheet>

      <FinishedSheet
        item={finishing}
        onClose={() => setFinishing(null)}
        onAnswer={({ addToList, always }) => {
          if (always) actions.setAlwaysAddFinished(true);
          const id = finishing.id;
          setFinishing(null);
          afterSheet(() => actions.finish(id, { addToList }));
        }}
      />
      <DeleteSheet
        item={deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          const id = deleting.id;
          setDeleting(null);
          afterSheet(() => actions.remove(id));
          close();
        }}
      />
    </div>
  );
}

function SearchBox({ query, setQuery, className }) {
  return (
    <div className={cn("relative", className)}>
      <SearchField value={query} onChange={(e) => setQuery(e.target.value)} className="w-full pr-12" />
      {query && (
        <button
          type="button"
          onClick={() => setQuery("")}
          aria-label="Clear search"
          className="absolute top-1/2 right-4 -translate-y-1/2 text-neutral-600"
        >
          <X size={20} strokeWidth={2} aria-hidden />
        </button>
      )}
    </div>
  );
}

function EmptyState({ title, text, children }) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center pt-12 text-center lg:pt-20">
      <EmptyShapes />
      <h2 className="mt-7 text-2xl leading-tight font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="mt-3 max-w-64 text-[15px] text-neutral-600">{text}</p>
      {children && <div className="mt-8 w-full space-y-3">{children}</div>}
    </div>
  );
}
