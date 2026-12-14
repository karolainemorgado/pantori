"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChefHat, Plus, ScanLine, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyShapes } from "@/components/ui/EmptyShapes";
import { useWhiteTone } from "@/lib/useTone";
import { CompactHero } from "@/components/ui/CompactHero";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { Sheet } from "@/components/ui/Sheet";
import { ReceiptDrawing } from "@/components/add/ReceiptFlow";
import { usePantry } from "@/lib/store/PantryStore";
import { pastDay } from "@/lib/format";
import { cn } from "@/lib/cn";
import { afterSheet, animate, rowStyle } from "@/lib/motion";

// Lista de compras da casa: campo para adicionar, "To buy", "Checked" e "Done shopping".
export function ListScreen() {
  const { list, ready, today, actions } = usePantry();
  useWhiteTone();
  const router = useRouter();
  const [text, setText] = useState("");
  const [doneOpen, setDoneOpen] = useState(false);

  if (!ready) return null;
  const toBuy = list.filter((l) => !l.checked);
  const checked = list.filter((l) => l.checked);

  function add(e) {
    e.preventDefault();
    const name = text.trim();
    if (!name) return;
    animate(() => actions.addToList(name.charAt(0).toUpperCase() + name.slice(1), null, { quiet: true }));
    setText("");
  }

  function finishShopping(scan) {
    setDoneOpen(false);
    if (scan) {
      actions.clearChecked();
      router.push("/add/receipt");
    } else afterSheet(() => actions.clearChecked());
  }

  return (
    <div className="px-5 pt-12 pb-36 lg:px-0 lg:pt-5 lg:pb-10">
      <div className="flex items-center justify-between">
        <div className="leading-tight">
          <h1 className="text-[30px] font-semibold tracking-[-0.02em] lg:text-[40px]">List</h1>
          <p className="mt-0.5 hidden text-sm font-medium text-neutral-500 lg:block">
            {list.length === 0 ? "Nothing to buy yet" : `${toBuy.length} to buy · shared with your home`}
          </p>
        </div>
        <Link href="/settings" aria-label="People at home" className="flex size-11 items-center justify-center rounded-full bg-surface text-fg lg:hidden">
          <Users size={20} strokeWidth={2} aria-hidden />
        </Link>
      </div>

      <CompactHero
        label="Shared with your home"
        count={toBuy.length}
        lines={[toBuy.length === 1 ? "item" : "items", "to buy"]}
        className="mt-[42px] lg:hidden"
      />
      <form onSubmit={add} className="mt-4 lg:mt-6 flex h-14 items-center rounded-full bg-surface pr-1.5 pl-5 lg:max-w-[640px]">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add an item"
          aria-label="Add an item"
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-neutral-500 focus-visible:outline-none!"
        />
        <button type="submit" aria-label="Add to list" className="flex size-11 items-center justify-center rounded-full bg-brand text-white">
          <Plus size={22} strokeWidth={2} aria-hidden />
        </button>
      </form>

      {list.length === 0 ? (
        <div className="mx-auto mt-16 flex max-w-80 flex-col items-center text-center">
          <EmptyShapes className="size-[132px]" />
          <h2 className="mt-7 text-2xl font-semibold tracking-[-0.01em]">Your list is empty</h2>
          <p className="mt-3 text-[15px] leading-[22px] text-neutral-600">
            Add things as you think of them. When something runs out, tap Finished and it can land here too.
          </p>
        </div>
      ) : (
        <div className="mt-7 lg:grid lg:grid-cols-[minmax(0,640px)_minmax(0,460px)] lg:items-start lg:gap-5">
          <section aria-label="To buy">
            {toBuy.length > 0 && (
              <>
                <SectionTitle title="To buy" count={toBuy.length} />
                <ul className="vt-row overflow-hidden rounded-card bg-surface" style={rowStyle("box-tobuy")}>
                  {toBuy.map((l, n) => (
                    <ListRow key={l.id} entry={l} today={today} first={n === 0} onToggle={() => animate(() => actions.toggleListItem(l.id))} />
                  ))}
                </ul>
              </>
            )}
          </section>
          <div className="mt-7 lg:mt-0">
            {checked.length > 0 && (
              <section aria-label="Checked">
                <SectionTitle title="Checked" count={checked.length} />
                <ul className="vt-row overflow-hidden rounded-card bg-surface" style={rowStyle("box-checked")}>
                  {checked.map((l, n) => (
                    <CheckedRow key={l.id} entry={l} first={n === 0} onToggle={() => animate(() => actions.toggleListItem(l.id))} />
                  ))}
                </ul>
                <Button variant="secondary" icon={Check} onClick={() => setDoneOpen(true)} className="vt-row mt-5" style={rowStyle("done-shopping")}>
                  Done shopping
                </Button>
              </section>
            )}
            <ScanCard className={cn("hidden lg:block", checked.length > 0 && "mt-5")} />
          </div>
        </div>
      )}

      <Sheet open={doneOpen} onClose={() => setDoneOpen(false)} label="All done">
        <div className="relative mt-3 h-[190px] w-full overflow-hidden rounded-card bg-powder-50">
          <span aria-hidden className="absolute -top-16 -right-16 size-52 rounded-full bg-powder-100" />
          <ReceiptDrawing />
          <span className="absolute right-[90px] bottom-8 flex size-12 items-center justify-center rounded-full bg-brand text-white">
            <ScanLine size={22} strokeWidth={2} aria-hidden />
          </span>
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-semibold tracking-[-0.01em]">
            All done. Scan the
            <br />
            receipt now?
          </h2>
          <p className="mx-auto mt-3 max-w-72 text-[15px] leading-[22px] text-neutral-600">
            Your {checked.length} checked {checked.length === 1 ? "item" : "items"} and anything else you bought go into the pantry in one go.
          </p>
        </div>
        <Button icon={ScanLine} onClick={() => finishShopping(true)}>
          Scan receipt
        </Button>
        <button type="button" onClick={() => finishShopping(false)} className="h-10 px-4 text-sm font-semibold text-brand">
          Later
        </button>
      </Sheet>
    </div>
  );
}

function SectionTitle({ title, count }) {
  return (
    <h2 className="vt-row mb-3 flex w-fit items-center gap-2 text-lg font-semibold" style={rowStyle(`sec-${title}`)}>
      {title}
      <span className="rounded-full border border-neutral-200 px-2 text-xs leading-5 font-medium text-neutral-600 lg:hidden">{count}</span>
    </h2>
  );
}

const TAGS = {
  finished: { label: "Finished", icon: Check, className: "bg-canvas text-neutral-700" },
  recipe: { label: "Recipe", icon: ChefHat, className: "bg-powder-50 text-brand" },
};

function ListRow({ entry, today, first, onToggle }) {
  const tag = TAGS[entry.source];
  return (
    <li className={cn("vt-row bg-surface first:rounded-t-card last:rounded-b-card", !first && "border-t border-neutral-100")} style={rowStyle(entry.id)}>
      <button type="button" onClick={onToggle} className="press flex w-full items-center gap-3.5 px-4 py-3.5 text-left" aria-label={`Check ${entry.name}`}>
        <span className="size-6 shrink-0 rounded-full border-2 border-neutral-300" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-semibold">{entry.name}</span>
          <span className="block text-[13px] text-neutral-500">
            {entry.addedBy} · {pastDay(entry.addedOn, today).replace(/^on /, "")}
          </span>
        </span>
        {tag && (
          <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium", tag.className)}>
            <tag.icon size={12} strokeWidth={2.25} aria-hidden /> {tag.label}
          </span>
        )}
      </button>
    </li>
  );
}

function CheckedRow({ entry, first, onToggle }) {
  return (
    <li className={cn("vt-row bg-surface first:rounded-t-card last:rounded-b-card", !first && "border-t border-neutral-100")} style={rowStyle(entry.id)}>
      <button type="button" onClick={onToggle} className="press flex w-full items-center gap-3.5 px-4 py-3 text-left" aria-label={`Uncheck ${entry.name}`}>
        <span className="check-pop flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-white" aria-hidden>
          <Check size={14} strokeWidth={2.5} />
        </span>
        <span className="truncate text-base text-neutral-500 line-through">{entry.name}</span>
      </button>
    </li>
  );
}

// Card do desktop: depois das compras, escanear a nota.
function ScanCard({ className }) {
  return (
    <Link href="/add/receipt" className={cn("relative h-[236px] text-white", className)}>
      <NotchedShape variant="hero" initial={{ w: 460, h: 236 }} />
      <div className="relative p-7 pr-24">
        <p className="text-sm font-medium text-powder-200">Back from the shop?</p>
        <p className="mt-2 text-[26px] leading-8 font-semibold tracking-[-0.01em]">Scan the receipt and add it all at once</p>
        <p className="mt-3 text-[13px] text-white/90">What you bought gets checked off the list.</p>
      </div>
      <span className="absolute right-0 bottom-0 flex size-[62px] items-center justify-center rounded-full bg-surface text-brand">
        <ScanLine size={24} strokeWidth={2} aria-hidden />
      </span>
    </Link>
  );
}
