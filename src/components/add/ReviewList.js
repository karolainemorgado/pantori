"use client";

import { useState } from "react";
import { Package, Refrigerator, Snowflake, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { DatePickerButton } from "@/components/ui/DatePickerButton";
import { shortDate } from "@/lib/expiry";
import { animate, rowStyle } from "@/lib/motion";

const PLACE = {
  fridge: { label: "Fridge", icon: Refrigerator, next: "freezer" },
  freezer: { label: "Freezer", icon: Snowflake, next: "pantry" },
  pantry: { label: "Pantry", icon: Package, next: "fridge" },
};


// Lista da revisão: tudo editável na linha, nada é salvo antes de confirmar.
export function ReviewList({ rows, today, onChange, onRemove }) {
  return (
    <ul className="vt-row overflow-hidden rounded-card bg-surface" style={rowStyle("box-review")}>
      {rows.map((r, n) => (
        <li key={r.key} className={cn("vt-row bg-surface first:rounded-t-card last:rounded-b-card", n > 0 && "border-t border-neutral-100")} style={rowStyle(r.key)}>
          {r.food ? (
            <ReviewRow row={r} today={today} onChange={(patch) => onChange(r.key, patch)} onRemove={() => onRemove(r.key)} />
          ) : (
            <div className="px-4 py-4">
              <div className="flex items-center justify-between">
                <p className="text-[17px] font-semibold text-neutral-500">{r.name}</p>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">Not food?</span>
              </div>
              <p className="mt-2 text-sm text-neutral-600">
                Left out of the pantry.{" "}
                <button type="button" onClick={() => animate(() => onChange(r.key, { food: true }))} className="font-semibold text-brand">
                  Add anyway
                </button>
              </p>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function ReviewRow({ row, today, onChange, onRemove }) {
  const [editingName, setEditingName] = useState(!row.name);
  const [editingQty, setEditingQty] = useState(false);
  const P = PLACE[row.place];
  return (
    <div className={cn("px-4 py-4", editingName && "bg-powder-50")}>
      <div className="flex items-center gap-3">
        {editingName ? (
          <input
            autoFocus
            value={row.name}
            onChange={(e) => onChange({ name: e.target.value })}
            onBlur={() => row.name.trim() && setEditingName(false)}
            onKeyDown={(e) => e.key === "Enter" && row.name.trim() && setEditingName(false)}
            placeholder="Item name"
            className="h-12 min-w-0 flex-1 rounded-[14px] border-2 border-brand bg-surface px-3 text-[17px] font-medium outline-none focus-visible:outline-none!"
          />
        ) : (
          <button type="button" onClick={() => setEditingName(true)} className="min-w-0 flex-1 truncate text-left text-[17px] font-semibold">
            {row.name}
          </button>
        )}
        <button type="button" onClick={onRemove} aria-label={`Remove ${row.name || "item"}`} className="text-neutral-500">
          <X size={20} strokeWidth={2} aria-hidden />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {editingQty ? (
          <input
            autoFocus
            value={row.quantity}
            onChange={(e) => onChange({ quantity: e.target.value })}
            onBlur={() => setEditingQty(false)}
            onKeyDown={(e) => e.key === "Enter" && setEditingQty(false)}
            aria-label="Quantity"
            className="h-9 w-28 rounded-[10px] border-2 border-brand bg-surface px-2.5 text-sm outline-none focus-visible:outline-none!"
          />
        ) : (
          <Pill onClick={() => setEditingQty(true)} className={editingName ? "border border-neutral-200 bg-surface" : "bg-canvas"}>
            {row.quantity || "Amount"}
          </Pill>
        )}
        <Pill onClick={() => onChange({ place: P.next })} className={editingName ? "border border-neutral-200 bg-surface" : "bg-canvas"} label={`Place: ${P.label}. Tap to change`}>
          <P.icon size={15} strokeWidth={2} aria-hidden /> {P.label}
        </Pill>
        <DatePickerButton
          value={row.expiresOn}
          onChange={(d) => onChange({ expiresOn: d, estimated: false })}
          label={`Expiry date: ${shortDate(row.expiresOn, today)}. Tap to change`}
          className={cn("inline-flex h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-sm font-medium", row.estimated ? "bg-powder-50 text-brand" : "bg-canvas text-fg")}
        >
          {row.estimated && <Sparkles size={14} strokeWidth={2} aria-hidden />}
          {shortDate(row.expiresOn, today)}
        </DatePickerButton>
      </div>
    </div>
  );
}

function Pill({ children, onClick, className, label }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className={cn("inline-flex h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-sm font-medium text-fg", className)}>
      {children}
    </button>
  );
}
