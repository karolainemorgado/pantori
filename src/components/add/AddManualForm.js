"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Calendar, Package, Refrigerator, Snowflake } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EstimatedBadge } from "@/components/ui/EstimatedBadge";
import { IconTile } from "@/components/ui/IconTile";
import { DatePickerButton } from "@/components/ui/DatePickerButton";
import { cn } from "@/lib/cn";
import { daysUntil, fullDate, shortDate } from "@/lib/expiry";
import { CATEGORY_LABEL, defaultPlace, guessCategory, suggestExpiry } from "@/lib/food";
import { usePantry } from "@/lib/store/PantryStore";
import { FlowHeader, FlowPage } from "./FlowHeader";

const PLACES = [
  { id: "pantry", label: "Pantry", icon: Package },
  { id: "fridge", label: "Fridge", icon: Refrigerator },
  { id: "freezer", label: "Freezer", icon: Snowflake },
];


function splitQuantity(q) {
  const m = /^(\S+)\s*(.*)$/.exec(q ?? "");
  return m ? [m[1], m[2]] : ["1", ""];
}

function relative(date, today) {
  const n = daysUntil(date, today);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n < 0) return `${-n} days ago`;
  return `In ${n} days`;
}

export function AddManualForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { items, today, ready, actions } = usePantry();
  const editing = items.find((i) => i.id === params.get("edit"));
  if (!ready) return null;
  return <Form key={editing?.id ?? "new"} editing={editing} initialName={params.get("name") ?? ""} today={today} actions={actions} router={router} />;
}

function Form({ editing, initialName, today, actions, router }) {
  const [qty0, unit0] = editing ? splitQuantity(editing.quantity) : ["1", ""];
  const [name, setName] = useState(editing?.name ?? initialName);
  const [qty, setQty] = useState(qty0);
  const [unit, setUnit] = useState(unit0);
  const [placeTouched, setPlaceTouched] = useState(!!editing);
  const [place, setPlace] = useState(editing?.place ?? null);
  const [dateTouched, setDateTouched] = useState(!!editing && !editing.estimated);
  const [date, setDate] = useState(editing?.expiresOn ?? null);

  const category = useMemo(() => guessCategory(name), [name]);
  const effPlace = placeTouched ? place : defaultPlace(category);
  const effDate = dateTouched || (editing && editing.estimated && date) ? date : suggestExpiry(category, effPlace, today);
  const estimated = !dateTouched;

  const save = (another) => {
    if (!name.trim()) return;
    const item = {
      name: name.trim(),
      category,
      quantity: [qty.trim() || "1", unit.trim()].filter(Boolean).join(" "),
      place: effPlace,
      expiresOn: effDate,
      estimated,
    };
    if (editing) {
      actions.updateItem(editing.id, item);
      router.push(`/pantry?item=${editing.id}`);
      return;
    }
    actions.addItems([item], { source: "manual", message: `${item.name} added to the pantry` });
    if (another) {
      setName("");
      setQty("1");
      setUnit("");
      setPlaceTouched(false);
      setDateTouched(false);
    } else {
      router.push("/pantry");
    }
  };

  return (
    <FlowPage>
      <FlowHeader title={editing ? "Edit item" : "Add item"} />
      <form
        className="mt-6 flex flex-1 flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          save(false);
        }}
      >
        <Field label="Name">
          <div className="flex h-14 items-center gap-3 rounded-[18px] border-2 border-transparent bg-surface pr-4 pl-2 focus-within:border-brand">
            <IconTile category={category} className="size-10" />
            <input
              autoFocus={!editing}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Greek yogurt"
              className="min-w-0 flex-1 bg-transparent text-base font-medium outline-none focus-visible:outline-none!"
            />
          </div>
          {name.trim() && (
            <p className="mt-2 text-xs text-neutral-600">Icon picked from the name: {CATEGORY_LABEL[category]}</p>
          )}
        </Field>

        <Field label="Quantity">
          <div className="flex gap-2">
            <input
              inputMode="decimal"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              aria-label="Amount"
              className="h-14 w-24 rounded-[18px] bg-surface px-4 text-base outline-none focus-visible:outline-2 focus-visible:outline-brand"
            />
            <input
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="Unit (optional), e.g. pot"
              aria-label="Unit"
              className="h-14 min-w-0 flex-1 rounded-[18px] bg-surface px-4 text-base outline-none placeholder:text-neutral-400 focus-visible:outline-2 focus-visible:outline-brand"
            />
          </div>
        </Field>

        <Field label="Where">
          <div className="grid grid-cols-3 gap-2">
            {PLACES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={effPlace === id}
                onClick={() => {
                  setPlace(id);
                  setPlaceTouched(true);
                }}
                className={cn(
                  "flex h-12 items-center justify-center gap-2 rounded-full text-[15px] font-semibold",
                  effPlace === id ? "bg-brand text-white" : "bg-surface text-fg",
                )}
              >
                <Icon size={18} strokeWidth={2} aria-hidden />
                {label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Expires">
          <DatePickerButton
            value={effDate}
            onChange={(d) => {
              setDate(d);
              setDateTouched(true);
            }}
            className="flex h-14 w-full items-center gap-3 rounded-[18px] bg-surface px-4 text-left"
          >
            <Calendar size={20} strokeWidth={2} className="text-fg" aria-hidden />
            <span className="flex-1 text-base font-medium">
              {estimated ? shortDate(effDate, today) : fullDate(effDate)} · {relative(effDate, today)}
            </span>
            {estimated && <EstimatedBadge />}
            <span className="text-sm font-semibold text-brand">Change</span>
          </DatePickerButton>
          {estimated && (
            <p className="mt-2 text-xs leading-4 text-neutral-600">
              Suggested for {CATEGORY_LABEL[category].toLowerCase()} in the {effPlace}. Change it if the pack says otherwise.
            </p>
          )}
          {!estimated && (
            <button type="button" onClick={() => setDateTouched(false)} className="mt-2 text-xs font-semibold text-brand">
              Use the suggested date
            </button>
          )}
        </Field>

        <div className="mt-auto space-y-3 pt-8">
          <Button type="submit" disabled={!name.trim()}>
            {editing ? "Save changes" : "Save"}
          </Button>
          {!editing && (
            <Button variant="secondary" disabled={!name.trim()} onClick={() => save(true)}>
              Save and add another
            </Button>
          )}
        </div>
      </form>
    </FlowPage>
  );
}

function Field({ label, children }) {
  return (
    <div className="mt-5 first:mt-0">
      <p className="mb-2 text-sm font-semibold text-fg-secondary">{label}</p>
      {children}
    </div>
  );
}
