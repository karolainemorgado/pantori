"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus } from "lucide-react";
import { FlowHeader, FlowPage } from "@/components/add/FlowHeader";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/IconTile";
import { leadingCount } from "@/lib/ai/parseUsage";
import { cn } from "@/lib/cn";
import { toneFor } from "@/lib/expiry";
import { usePantry } from "@/lib/store/PantryStore";
import { useUpUI, useUseUpUI } from "@/lib/store/useUpUI";

const ACTIONS = ["used", "finished", "thrown"];
const ACTION_LABEL = { used: "Used some", finished: "Finished", thrown: "Thrown away" };

// Conferir o que a frase muda na despensa, ajustar e só então atualizar (com Undo).
export function UseUpCheck() {
  const router = useRouter();
  const { pending } = useUseUpUI();
  const { today, actions } = usePantry();
  const [rows, setRows] = useState(() =>
    (pending?.changes ?? []).map((c) => {
      const c0 = leadingCount(c.item.quantity);
      const count = c0 > 1 ? c0 : null; // passo a passo só faz sentido com 2 ou mais
      const n = c.action === "finished" && count != null ? count : c.amount;
      return { ...c, count, amount: n, action: count != null && c.action !== "thrown" ? "used" : c.action, addToList: true };
    }),
  );

  useEffect(() => {
    if (!pending) router.replace("/");
  }, [pending, router]);
  if (!pending || !today) return null;

  // Com quantidade em número, "usar tudo" é o mesmo que acabar.
  const effective = (r) => (r.action === "used" && r.count != null && r.amount >= r.count ? "finished" : r.action);
  const update = (i, patch) => setRows((rs) => rs.map((r, k) => (k === i ? { ...r, ...patch } : r)));

  function apply() {
    const changes = rows.map((r) => ({ item: r.item, action: effective(r), amount: r.amount, addToList: r.addToList }));
    const parts = changes.map((c) =>
      c.action === "used" && c.amount != null && leadingCount(c.item.quantity) != null ? `${c.amount} ${c.item.name.toLowerCase()}` : c.item.name.toLowerCase(),
    );
    actions.applyUsage(changes, `Pantry updated: ${parts.join(", ")}`);
    useUpUI.reset();
    router.back();
  }

  function edit() {
    useUpUI.open({ text: pending.text });
    router.back();
  }

  return (
    <FlowPage>
      <FlowHeader title="Check changes" back onBack={edit} />
      <h2 className="mt-7 text-[30px] leading-9 font-semibold tracking-[-0.02em]">Here&apos;s what I understood</h2>
      <p className="mt-1.5 text-[15px] leading-[22px] text-neutral-600">“{pending.text}”</p>

      <ul className="mt-6 space-y-2">
        {rows.map((r, i) => {
          const act = effective(r);
          const stepper = r.count != null && r.action !== "thrown";
          return (
            <li key={r.item.id} className="enter-rise rounded-row bg-surface p-4" style={{ "--i": i }}>
              <div className="flex items-center gap-3">
                <IconTile category={r.item.category} tone={toneFor(r.item.expiresOn, today)} className="size-11" />
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-base font-semibold">{r.item.name}</p>
                  <p className={cn("mt-1 text-[13px] font-medium", act === "used" ? "text-brand" : "text-neutral-600")}>{subline(r, act)}</p>
                </div>
                {stepper ? (
                  <div className="flex h-9 items-center rounded-full bg-canvas">
                    <button type="button" aria-label="Less" disabled={r.amount <= 1} onClick={() => update(i, { amount: r.amount - 1 })} className="flex size-9 items-center justify-center text-fg disabled:text-neutral-300">
                      <Minus size={18} strokeWidth={2} aria-hidden />
                    </button>
                    <span className="w-6 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">{r.amount}</span>
                    <button type="button" aria-label="More" disabled={r.amount >= r.count} onClick={() => update(i, { amount: r.amount + 1 })} className="flex size-9 items-center justify-center text-fg disabled:text-neutral-300">
                      <Plus size={18} strokeWidth={2} aria-hidden />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => update(i, { action: ACTIONS[(ACTIONS.indexOf(r.action) + 1) % ACTIONS.length], amount: r.amount ?? 1 })}
                    aria-label={`${ACTION_LABEL[r.action]}. Tap to change`}
                    className="press h-9 shrink-0 rounded-full bg-canvas px-3.5 text-sm font-semibold"
                  >
                    {ACTION_LABEL[r.action]}
                  </button>
                )}
              </div>
              {act === "finished" && (
                <label className="mt-3.5 flex cursor-pointer items-center gap-2.5 border-t border-neutral-100 pt-3.5 text-sm font-medium">
                  <input type="checkbox" checked={r.addToList} onChange={(e) => update(i, { addToList: e.target.checked })} className="peer sr-only" />
                  <span className="flex size-5 items-center justify-center rounded-[6px] border-2 border-neutral-300 text-white peer-checked:border-brand peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-brand">
                    {r.addToList && <Check size={14} strokeWidth={3} aria-hidden />}
                  </span>
                  Add {r.item.name.toLowerCase()} to the shopping list
                </label>
              )}
            </li>
          );
        })}
        {pending.notFound.map((name, i) => (
          <li key={name} className="enter-rise rounded-row border border-dashed border-neutral-300 px-[18px] py-3" style={{ "--i": rows.length + i }}>
            <p className="text-base font-semibold text-neutral-600">{name}</p>
            <p className="mt-0.5 text-[13px] text-neutral-500">Not in your pantry, nothing changes</p>
          </li>
        ))}
      </ul>

      <div className="sticky bottom-0 mt-auto -mx-5 bg-canvas px-5 pt-8 pb-2 lg:static lg:mx-0 lg:px-0">
        <Button onClick={apply}>Update pantry</Button>
        <button type="button" onClick={edit} className="mt-3 w-full py-1.5 text-sm font-semibold text-brand">
          Edit what I said
        </button>
      </div>
    </FlowPage>
  );
}

function subline(r, act) {
  if (act === "thrown") return "Thrown away · leaves the pantry";
  if (act === "finished") return r.count != null && r.action === "used" ? "All used · leaves the pantry" : "Finished · leaves the pantry";
  if (r.count != null) return `Used ${r.amount} · ${r.count - r.amount} left`;
  return "Used some · marked “Some left”";
}
