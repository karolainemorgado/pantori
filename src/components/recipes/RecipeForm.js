"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ingredientMatches, parseIngredient } from "@/lib/ai/recipes";
import { usePantry } from "@/lib/store/PantryStore";
import { cn } from "@/lib/cn";
import { animate, rowStyle } from "@/lib/motion";

const input = "h-14 w-full rounded-[18px] bg-surface px-[18px] text-base text-fg placeholder:text-neutral-400 focus-visible:outline-none! focus:ring-2 focus:ring-brand";

// Receita própria: nova ou editada (?edit=id). Cada ingrediente mostra na hora
// se já tem em casa ou se vai para a lista de compras.
export function RecipeForm() {
  const editId = useSearchParams().get("edit");
  const { recipes, ready } = usePantry();
  if (!ready) return null;
  const editing = editId ? recipes.find((r) => r.id === editId) : null;
  return <Form key={editing?.id ?? "new"} editing={editing} />;
}

function Form({ editing }) {
  const router = useRouter();
  const { items, actions } = usePantry();
  const [title, setTitle] = useState(editing?.title ?? "");
  const [minutes, setMinutes] = useState(editing?.minutes ? String(editing.minutes) : "");
  const [serves, setServes] = useState(editing?.serves ? String(editing.serves) : "");
  const [ingredients, setIngredients] = useState(editing?.ingredients ?? []);
  const [steps, setSteps] = useState(editing?.steps ?? []);
  const [ingText, setIngText] = useState("");
  const [stepText, setStepText] = useState("");

  const atHome = (ing) => items.some((i) => ingredientMatches(ing, i.name));
  const haveCount = ingredients.filter(atHome).length;
  const canSave = title.trim() && ingredients.length > 0;

  function addIngredient(e) {
    e.preventDefault();
    if (!ingText.trim()) return;
    const parsed = parseIngredient(ingText);
    animate(() => setIngredients((l) => [...l, parsed]));
    setIngText("");
  }
  function addStep(e) {
    e.preventDefault();
    if (!stepText.trim()) return;
    animate(() => setSteps((l) => [...l, stepText.trim()]));
    setStepText("");
  }
  function save() {
    if (!canSave) return;
    const id = actions.saveRecipe({
      ...(editing ?? { source: "own" }),
      title: title.trim(),
      minutes: Number(minutes) || 30,
      serves: Number(serves) || undefined,
      ingredients: ingredients.map(({ key, ...rest }) => (editing?.source === "ai" ? { key, ...rest } : rest)),
      steps,
    });
    router.replace(`/recipes/view?id=${id}`);
  }

  return (
    <div className="mx-auto max-w-xl px-5 pt-12 pb-36 lg:mx-0 lg:max-w-[640px] lg:px-0 lg:pt-5 lg:pb-10">
      <header className="relative flex h-11 items-center justify-center lg:justify-start lg:gap-4">
        <button type="button" onClick={() => router.back()} aria-label="Back" className="absolute left-0 flex size-11 items-center justify-center rounded-full bg-surface text-fg lg:static">
          <ChevronLeft size={20} strokeWidth={2} aria-hidden />
        </button>
        <h1 className="text-base font-semibold lg:text-[28px] lg:tracking-[-0.02em]">{editing ? "Edit recipe" : "New recipe"}</h1>
      </header>

      <div className="mt-7 flex flex-col gap-5">
        <Field label="Name">
          <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Grandma's lentil soup" aria-label="Recipe name" />
        </Field>
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="Time">
            <div className="relative">
              <input className={cn(input, "pr-14")} inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, ""))} placeholder="30" aria-label="Minutes" />
              <span className="absolute top-1/2 right-[18px] -translate-y-1/2 text-sm text-neutral-500">min</span>
            </div>
          </Field>
          <Field label="Serves">
            <input className={input} inputMode="numeric" value={serves} onChange={(e) => setServes(e.target.value.replace(/\D/g, ""))} placeholder="2" aria-label="Serves" />
          </Field>
        </div>

        <section>
          <div className="mb-2 flex items-baseline justify-between">
            <p className="text-sm font-semibold text-fg-secondary">Ingredients</p>
            {ingredients.length > 0 && (
              <p className="text-[13px] text-neutral-500">
                {haveCount} of {ingredients.length} at home
              </p>
            )}
          </div>
          <div className="rounded-card bg-surface p-2">
            {ingredients.length > 0 && (
              <ul className="mb-1">
                {ingredients.map((ing, n) => {
                  const home = atHome(ing);
                  return (
                    <li key={`${ing.name}-${n}`} className={cn("vt-row flex items-center gap-3 bg-surface px-2 py-2.5", n > 0 && "border-t border-neutral-100")} style={rowStyle(`ing-${n}-${ing.name}`)}>
                      <span className="min-w-0 flex-1 text-[15px]">
                        {ing.name}
                        {ing.qty && <span className="text-neutral-500"> · {ing.qty}</span>}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                          home ? "bg-green-50 text-green-700" : "bg-surface-muted text-fg",
                        )}
                      >
                        {home && <Check size={12} strokeWidth={2.5} aria-hidden />}
                        {home ? "At home" : "To buy"}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${ing.name}`}
                        onClick={() => animate(() => setIngredients((l) => l.filter((_, k) => k !== n)))}
                        className="flex size-8 items-center justify-center rounded-full text-neutral-500 hover:bg-canvas"
                      >
                        <X size={16} strokeWidth={2} aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <form onSubmit={addIngredient} className="flex gap-2">
              <input
                className={cn(input, "h-12 bg-canvas")}
                value={ingText}
                onChange={(e) => setIngText(e.target.value)}
                placeholder="Add an ingredient, like 2 eggs"
                aria-label="Add an ingredient"
              />
              <button type="submit" aria-label="Add ingredient" className="press flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-white disabled:bg-neutral-200" disabled={!ingText.trim()}>
                <Plus size={20} strokeWidth={2} aria-hidden />
              </button>
            </form>
          </div>
        </section>

        <section>
          <p className="mb-2 text-sm font-semibold text-fg-secondary">Steps</p>
          <div className="rounded-card bg-surface p-2">
            {steps.length > 0 && (
              <ol className="mb-1">
                {steps.map((st, n) => (
                  <li key={`${n}-${st}`} className={cn("vt-row flex items-start gap-3 bg-surface px-2 py-3 text-[15px] leading-[22px]", n > 0 && "border-t border-neutral-100")} style={rowStyle(`step-${n}`)}>
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-powder-50 text-xs font-semibold text-brand">{n + 1}</span>
                    <span className="flex-1">{st}</span>
                    <button
                      type="button"
                      aria-label={`Remove step ${n + 1}`}
                      onClick={() => animate(() => setSteps((l) => l.filter((_, k) => k !== n)))}
                      className="flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-500 hover:bg-canvas"
                    >
                      <X size={16} strokeWidth={2} aria-hidden />
                    </button>
                  </li>
                ))}
              </ol>
            )}
            <form onSubmit={addStep} className="flex gap-2">
              <input className={cn(input, "h-12 bg-canvas")} value={stepText} onChange={(e) => setStepText(e.target.value)} placeholder={`Step ${steps.length + 1}`} aria-label="Add a step" />
              <button type="submit" aria-label="Add step" className="press flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-white disabled:bg-neutral-200" disabled={!stepText.trim()}>
                <Plus size={20} strokeWidth={2} aria-hidden />
              </button>
            </form>
          </div>
        </section>

        <Button onClick={save} disabled={!canSave} className="mt-2">
          {editing ? "Save changes" : "Save recipe"}
        </Button>
        {!canSave && <p className="-mt-2 text-center text-[13px] text-neutral-500">Add a name and at least one ingredient.</p>}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-fg-secondary">{label}</p>
      {children}
    </div>
  );
}
