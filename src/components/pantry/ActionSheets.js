"use client";

import { useState } from "react";
import { ListChecks } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";

// "Finished": pergunta se vai para a lista, com a opção de sempre adicionar.
export function FinishedSheet({ item, onAnswer, onClose }) {
  const [always, setAlways] = useState(false);
  return (
    <Sheet open={!!item} onClose={onClose} label="Finished">
      {item && (
        <>
          <span className="relative mt-3 flex size-[72px] items-center justify-center overflow-hidden rounded-[22px] bg-powder-100 text-fg">
            <span aria-hidden className="absolute -right-0 -bottom-0 size-9 rounded-tl-full bg-powder-200" />
            <ListChecks size={28} strokeWidth={2} className="relative" aria-hidden />
          </span>
          <div className="text-center">
            <h2 className="text-2xl font-semibold tracking-[-0.01em]">{item.name} is finished</h2>
            <p className="mx-auto mt-3 max-w-64 text-base text-neutral-600">Add it to the shopping list so nobody forgets?</p>
          </div>
          <Button onClick={() => onAnswer({ addToList: true, always })}>Add to list</Button>
          <label className="flex items-center gap-3 text-sm text-fg-secondary">
            <input
              type="checkbox"
              checked={always}
              onChange={(e) => setAlways(e.target.checked)}
              className="size-5 rounded-md accent-ultramar-600"
            />
            Always add finished items to the list
          </label>
          <button type="button" onClick={() => onAnswer({ addToList: false, always: false })} className="text-sm font-semibold text-brand">
            Not now
          </button>
        </>
      )}
    </Sheet>
  );
}

// Delete pede confirmação (as ações rápidas não pedem, porque têm Undo).
export function DeleteSheet({ item, onConfirm, onClose }) {
  return (
    <Sheet open={!!item} onClose={onClose} label="Delete item">
      {item && (
        <>
          <div className="mt-2 text-center">
            <h2 className="text-2xl font-semibold tracking-[-0.01em]">Delete {item.name}?</h2>
            <p className="mx-auto mt-3 max-w-72 text-base text-neutral-600">
              Use this for items added by mistake. It won&apos;t count as used or thrown away.
            </p>
          </div>
          <Button onClick={onConfirm} className="bg-red-600 active:bg-red-700">Delete item</Button>
          <Button variant="secondary" onClick={onClose} className="bg-canvas">Cancel</Button>
        </>
      )}
    </Sheet>
  );
}
