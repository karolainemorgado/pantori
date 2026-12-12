"use client";

import { Calendar, Check, Minus, Pencil, ReceiptText, Trash2, TriangleAlert, X } from "lucide-react";
import { EstimatedBadge } from "@/components/ui/EstimatedBadge";
import { ExpiryTag } from "@/components/ui/ExpiryTag";
import { FoodIcon } from "@/components/ui/FoodIcon";
import { IconTile } from "@/components/ui/IconTile";
import { cn } from "@/lib/cn";
import { expiryLabel, expiryStatus, TONE_CLASSES, toneFor } from "@/lib/expiry";
import { itemDetail, longDate, pastDay } from "@/lib/format";

function expiryLine(item, today) {
  const status = expiryStatus(item.expiresOn, today);
  const verb = status === "expired" ? "Expired" : "Expires";
  return `${verb} ${longDate(item.expiresOn)}`;
}

function addedLine(item, today) {
  const from = item.source === "receipt" ? ", from a receipt" : "";
  return `Added by ${item.addedBy} ${pastDay(item.addedOn, today)}${from}`;
}

const ACTIONS = [
  { key: "used", label: "Used some", icon: Minus, box: "bg-powder-100 text-fg", shape: "bg-powder-200", iconColor: "text-fg" },
  { key: "finished", label: "Finished", icon: Check, box: "bg-brand text-white", shape: "bg-ultramar-500", iconColor: "text-white" },
  { key: "thrown", label: "Thrown away", icon: Trash2, box: "bg-red-50 text-red-700", shape: "bg-red-100", iconColor: "text-red-600" },
];

// Ações rápidas: no máximo 2 toques a partir da lista. Sem confirmação, porque têm Undo.
export function QuickActions({ onAction, compact }) {
  return (
    <div className="grid w-full grid-cols-3 gap-2">
      {ACTIONS.map(({ key, label, icon: Icon, box, shape, iconColor }) => (
        <button
          key={key}
          type="button"
          onClick={() => onAction(key)}
          className={cn("relative flex flex-col justify-between overflow-hidden rounded-xl text-left transition-opacity active:opacity-80", compact ? "h-[100px] p-3.5" : "h-28 p-4", box)}
        >
          <span aria-hidden className={cn("absolute -right-0 -bottom-0 size-[45px] rounded-tl-full", shape)} />
          <Icon size={24} strokeWidth={2} className={cn("relative", iconColor)} aria-hidden />
          <span className="relative text-sm font-semibold whitespace-nowrap">{label}</span>
        </button>
      ))}
    </div>
  );
}

function InfoBox({ item, today }) {
  const tone = toneFor(item.expiresOn, today);
  const urgent = tone === "red";
  return (
    <div className="flex w-full flex-col gap-3 rounded-[20px] bg-canvas px-4 py-3.5 text-sm font-medium">
      <p className={cn("flex items-center gap-2.5", urgent ? "text-red-600" : TONE_CLASSES[tone].text)}>
        {urgent ? <TriangleAlert size={18} strokeWidth={2} aria-hidden /> : <Calendar size={18} strokeWidth={2} aria-hidden />}
        {expiryLine(item, today)}
        {item.estimated && <EstimatedBadge className="ml-1" />}
      </p>
      <p className="flex items-center gap-2.5 text-fg-secondary">
        <ReceiptText size={18} strokeWidth={2} className="text-neutral-600" aria-hidden />
        {addedLine(item, today)}
      </p>
    </div>
  );
}

function DeleteLink({ onDelete }) {
  return (
    <p className="text-center text-sm text-neutral-600">
      Added by mistake?{" "}
      <button type="button" onClick={onDelete} className="font-semibold text-red-600">
        Delete item
      </button>
    </p>
  );
}

// Conteúdo do sheet no celular.
export function ItemDetailSheetContent({ item, today, onAction, onDelete, onEdit }) {
  const tone = toneFor(item.expiresOn, today);
  return (
    <>
      <div className="flex w-full items-center gap-4">
        <IconTile category={item.category} tone={tone} size="lg" />
        <div className="min-w-0 flex-1 leading-tight">
          <h2 className="truncate text-[26px] font-semibold tracking-[-0.015em]">{item.name}</h2>
          <p className="mt-0.5 text-sm text-neutral-600">{itemDetail(item)}</p>
        </div>
        <button type="button" onClick={onEdit} aria-label="Edit item" className="press flex size-11 shrink-0 items-center justify-center rounded-full bg-canvas text-fg">
          <Pencil size={18} strokeWidth={2} aria-hidden />
        </button>
      </div>
      <InfoBox item={item} today={today} />
      <h3 className="w-full text-lg font-semibold tracking-[-0.01em]">What happened to it?</h3>
      <QuickActions onAction={onAction} />
      <DeleteLink onDelete={onDelete} />
    </>
  );
}

// Painel da direita no desktop.
export function ItemDetailPanel({ item, today, onAction, onDelete, onClose, onEdit }) {
  const tone = toneFor(item.expiresOn, today);
  const t = TONE_CLASSES[tone];
  return (
    <aside className="sticky top-5 flex h-[calc(100dvh-40px)] w-[400px] shrink-0 flex-col gap-5 overflow-y-auto rounded-card bg-surface p-6">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-neutral-500">Item</span>
        <div className="flex gap-2">
          <button type="button" onClick={onEdit} aria-label="Edit item" className="flex size-10 items-center justify-center rounded-full bg-canvas text-fg">
            <Pencil size={18} strokeWidth={2} aria-hidden />
          </button>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-10 items-center justify-center rounded-full bg-canvas text-fg">
            <X size={18} strokeWidth={2} aria-hidden />
          </button>
        </div>
      </div>
      <div className={cn("relative flex h-[178px] items-center justify-center overflow-hidden rounded-[24px]", t.tile)}>
        <span aria-hidden className={cn("absolute -top-10 -left-10 size-32 rounded-full opacity-60", tone === "red" ? "bg-red-100" : tone === "amber" ? "bg-amber-100" : "bg-neutral-100")} />
        <span aria-hidden className={cn("absolute -right-6 -bottom-10 size-32 rounded-full opacity-60", tone === "red" ? "bg-red-100" : tone === "amber" ? "bg-amber-100" : "bg-neutral-100")} />
        <ExpiryTag tone={tone} className="absolute top-4 left-4">{expiryLabel(item.expiresOn, today)}</ExpiryTag>
        <FoodIcon category={item.category} size={52} strokeWidth={1.5} className={cn("relative", t.icon ?? t.text)} />
      </div>
      <div className="leading-tight">
        <h2 className="text-[30px] font-semibold tracking-[-0.02em]">{item.name}</h2>
        <p className="mt-1 text-sm text-neutral-600">{itemDetail(item)}</p>
      </div>
      <InfoBox item={item} today={today} />
      <h3 className="text-lg font-semibold tracking-[-0.01em]">What happened to it?</h3>
      <QuickActions onAction={onAction} compact />
      <p className="text-[13px] text-neutral-600">
        Added by mistake?{" "}
        <button type="button" onClick={onDelete} className="font-semibold text-red-600">
          Delete item
        </button>
      </p>
    </aside>
  );
}
