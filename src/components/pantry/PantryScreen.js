"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { EmptyShapes } from "@/components/ui/EmptyShapes";
import { FilterChip } from "@/components/ui/FilterChip";
import { PantryRow } from "@/components/ui/ItemRow";
import { afterSheet, animate, rowStyle } from "@/lib/motion";
import { SearchField } from "@/components/ui/SearchField";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { expiryLabel, toneFor } from "@/lib/expiry";
import { applyFilters, groupItems, groupOf, SORT_SHORT } from "@/lib/pantrySort";
import { useWhiteTone } from "@/lib/useTone";
import { CompactHero } from "@/components/ui/CompactHero";
import { ToolbarButton } from "@/components/ui/ToolbarButton";
import { SortFilterContent } from "./SortFilter";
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
  useWhiteTone();

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [place, setPlace] = useState(params.get("place") ?? "all");
  const [selectedId, setSelectedId] = useState(params.get("item"));
  const [sort, setSortState] = useState(params.get("sort") === "recent" ? "recent" : "category");
  const [show, setShowState] = useState(params.get("show") === "soon" ? ["expired", "week"] : []);
  const [cats, setCatsState] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const setSort = (v) => animate(() => setSortState(v));
  const setShow = (v) => animate(() => setShowState(v));
  const setCats = (v) => animate(() => setCatsState(v));
  const [finishing, setFinishing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const counts = useMemo(() => {
    const c = { all: items.length };
    for (const f of FILTERS.slice(1)) c[f.id] = items.filter((i) => i.place === f.id).length;
    return c;
  }, [items]);

  const visible = useMemo(() => {
    if (!today) return [];
    const q = query.trim().toLowerCase();
    const inPlace = items.filter((i) => (place === "all" || i.place === place) && (!q || i.name.toLowerCase().includes(q)));
    return applyFilters(inPlace, { show, cats }, today);
  }, [items, place, query, show, cats, today]);

  const catCounts = useMemo(() => {
    const c = {};
    for (const i of items) c[groupOf(i.category).id] = (c[groupOf(i.category).id] ?? 0) + 1;
    return c;
  }, [items]);

  const groups = useMemo(() => (today ? groupItems(visible, sort, today) : []), [visible, sort, today]);
  const filterCount = show.length + cats.length;

  const selected = items.find((i) => i.id === selectedId) ?? null;

  if (!ready) return null;

  const close = () => setSelectedId(null);
  function openFilters() {
    setSelectedId(null);
    setFiltersOpen(true);
  }
  const filterProps = {
    sort,
    setSort,
    show,
    setShow,
    cats,
    setCats,
    catCounts,
    resultCount: visible.length,
    onClose: () => setFiltersOpen(false),
  };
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
  const placeCount = new Set(items.map((i) => i.place)).size;
  const header = (
    <>
      <div className="flex items-center justify-between">
        <div className="leading-tight">
          <h1 className="text-[30px] font-semibold tracking-[-0.02em] lg:text-[40px]">Pantry</h1>
        </div>
        <div className="flex items-center gap-3">
          <SearchBox query={query} setQuery={setQuery} className="hidden w-[300px] lg:flex" />

        </div>
      </div>
      {items.length > 0 && (
        <CompactHero
          label="In your pantry"
          count={items.length}
          lines={[items.length === 1 ? "item in" : "items in", `${placeCount} ${placeCount === 1 ? "place" : "places"}`]}
          className="mt-[42px] lg:hidden"
        />
      )}
      <SearchBox query={query} setQuery={setQuery} className="mt-4 lg:hidden" />
      <div className="mt-4 flex gap-2 lg:mt-6">
        <ToolbarButton icon={ArrowUpDown} label={`Sort: ${SORT_SHORT[sort]}`} onClick={openFilters} aria-haspopup="dialog" />
        <ToolbarButton
          icon={SlidersHorizontal}
          label={filterCount ? `Filters · ${filterCount}` : "Filters"}
          active={filterCount > 0}
          onClick={openFilters}
          aria-haspopup="dialog"
        />
      </div>
      <div className="mt-4 flex gap-1.5 overflow-x-auto lg:mt-5">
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
  } else if (visible.length === 0 && filterCount > 0) {
    body = (
      <EmptyState title={<>Nothing matches<br />these filters</>} text="Try fewer filters, or clear them to see the whole pantry.">
        <Button variant="secondary" onClick={() => { setShow([]); setCats([]); }}>Clear filters</Button>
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
                    onClick={() => {
                      setFiltersOpen(false);
                      setSelectedId(i.id);
                    }}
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

      {filtersOpen && (
        <aside className="sticky top-5 hidden h-[calc(100dvh-40px)] w-[400px] shrink-0 flex-col overflow-y-auto rounded-card bg-surface p-6 lg:flex">
          <SortFilterContent {...filterProps} panel />
        </aside>
      )}

      <Sheet open={filtersOpen} onClose={() => setFiltersOpen(false)} label="Sort and filter" desktop="none">
        <SortFilterContent {...filterProps} />
      </Sheet>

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
