"use client";

import { useState, ViewTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Bookmark, Check, ChevronLeft, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { CircleButton } from "@/components/ui/CircleButton";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { SourceBadge } from "@/components/recipes/RecipesScreen";
import { Sheet } from "@/components/ui/Sheet";
import { EmptyShapes } from "@/components/ui/EmptyShapes";
import { generateRecipe, matchRecipe, RecipeError } from "@/lib/ai/recipes";
import { expiryLabel, TONE_CLASSES, toneFor } from "@/lib/expiry";
import { usePantry } from "@/lib/store/PantryStore";
import { cn } from "@/lib/cn";
import { afterSheet, animate, rowStyle } from "@/lib/motion";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const savedDate = (iso) => {
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
};
let round = 1;

// Detalhe da receita: You have / You need / Steps, "I cooked this" no encaixe.
export function RecipeDetail() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const { items, list, recipes, generated, ready, today, actions } = usePantry();
  const [cooked, setCooked] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [trying, setTrying] = useState(false);
  const [limit, setLimit] = useState(false);
  if (!ready) return null;
  const saved = recipes.find((r) => r.id === id);
  const recipe = saved ?? (generated?.id === id ? generated : null);

  if (trying) {
    return (
      <div className="flex flex-col items-center px-5 pt-24 text-center lg:pt-20">
        <EmptyShapes className="size-[132px] animate-pulse" />
        <h1 className="mt-6 text-[22px] leading-7 font-semibold tracking-[-0.01em]">Finding another idea…</h1>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="px-5 pt-12 lg:px-0 lg:pt-5">
        <h1 className="text-2xl font-semibold">This recipe isn&apos;t here anymore</h1>
        <p className="mt-2 text-neutral-600">It was deleted, or it was an idea that wasn&apos;t saved.</p>
        <Link href="/recipes" className="mt-4 inline-block font-semibold text-brand">
          See your recipes
        </Link>
      </div>
    );
  }

  const { have, need, usesFirst } = matchRecipe(recipe, items, today);
  const onList = new Set(list.filter((l) => !l.checked).map((l) => l.name.toLowerCase()));
  const missing = need.filter((n) => !onList.has(n.name.toLowerCase()));
  const total = recipe.ingredients.length;

  async function tryAnother() {
    setLimit(false);
    animate(() => setTrying(true));
    try {
      const next = await generateRecipe(items, { round: round++ });
      actions.setGenerated(next);
      router.replace(`/recipes/view?id=${next.id}`);
    } catch (e) {
      if (e instanceof RecipeError) setLimit(true);
    }
    setTrying(false);
  }

  function save() {
    animate(() => actions.saveRecipe(recipe));
  }

  function cook() {
    animate(() => {
      actions.cooked(
        have.map((h) => h.item.id),
        recipe.title,
      );
      setCooked(true);
    });
  }

  const hero = (
    <section aria-label={recipe.title}>
      <ViewTransition name={`recipe-${recipe.id}`} share="morph" default="none">
        <div className="relative h-[236px] text-white">
          <NotchedShape variant="hero" initial={{ w: 350, h: 236 }} />
          <div className="relative p-[22px] pr-16 lg:p-7">
            <p className="text-sm font-medium text-powder-200">
              {recipe.minutes} min{recipe.serves ? ` · Serves ${recipe.serves}` : ""}
              <span className="hidden lg:inline"> · {have.length} of {total} ingredients at home</span>
            </p>
            <h1 className="mt-2 text-[28px] leading-[34px] font-semibold tracking-[-0.01em] lg:text-[34px] lg:leading-10">{recipe.title}</h1>
            <p className="mt-5 text-sm text-white/90 lg:hidden">
              {have.length} of {total} ingredients at home
            </p>
          </div>
          {usesFirst.length > 0 && (
            <ul className="absolute bottom-7 left-7 hidden gap-2 lg:flex">
              {usesFirst.map((h) => (
                <li key={h.name}>
                  <Chip variant="onBrand">{h.item.name}</Chip>
                </li>
              ))}
            </ul>
          )}
          <CircleButton
            icon={Check}
            size={62}
            tone="brand"
            label="I cooked this"
            onClick={cook}
            disabled={cooked || have.length === 0}
            className="absolute right-0 bottom-0 disabled:opacity-60"
          />
        </div>
      </ViewTransition>
      <p className="mt-2 pr-1 text-right text-[13px] font-medium text-brand">{cooked ? "Cooked, pantry updated" : "I cooked this"}</p>
    </section>
  );

  const steps = (
    <section className="mt-6 lg:mt-4">
      <h2 className="mb-3 text-lg font-semibold">Steps</h2>
      {recipe.steps.length === 0 && <p className="rounded-card bg-surface p-5 text-[15px] text-neutral-600">No steps yet. Tap the pencil to add them.</p>}
      <ol className={cn("flex flex-col gap-4 rounded-card bg-surface p-5", recipe.steps.length === 0 && "hidden")}>
        {recipe.steps.map((s, n) => (
          <li key={n} className="flex gap-3 text-[15px] leading-[22px]">
            <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold", n === 0 ? "bg-brand text-white" : "bg-powder-50 text-brand")}>{n + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs text-neutral-500">
        {recipe.source === "own"
          ? `Your recipe, saved on ${savedDate(recipe.savedOn)}.`
          : "Generated by AI from your pantry. Check allergies and cooking times."}
      </p>
    </section>
  );

  const ingredients = (
    <>
      <section className={cn("mt-6 lg:mt-0", have.length === 0 && "hidden")}>
        <SectionTitle title="You have" count={have.length} />
        <ul className="overflow-hidden rounded-card bg-surface">
          {have.map((h, n) => {
            const tone = toneFor(h.item.expiresOn, today);
            const t = TONE_CLASSES[tone];
            return (
              <li key={h.name} className={cn("flex items-center gap-3 px-4 py-3", n > 0 && "border-t border-neutral-100")}>
                <span className="flex size-6 items-center justify-center rounded-full bg-powder-50 text-brand">
                  <Check size={14} strokeWidth={2.5} aria-hidden />
                </span>
                <span className="flex-1 text-[15px]">{h.item.name}</span>
                {tone !== "muted" && <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", t.tile, t.text)}>{expiryLabel(h.item.expiresOn, today)}</span>}
              </li>
            );
          })}
        </ul>
      </section>
      {need.length > 0 && (
        <section className="mt-6">
          <SectionTitle title="You need" count={need.length} />
          <div className="rounded-card bg-surface p-2">
            <ul>
              {need.map((n, k) => (
                <li key={n.name} className={cn("vt-row flex items-center gap-3 bg-surface px-2 py-3", k > 0 && "border-t border-neutral-100")} style={rowStyle(`need-${n.name}`)}>
                  <span className="size-6 rounded-full border-2 border-neutral-300" aria-hidden />
                  <span className="flex-1 text-[15px]">
                    {n.name}
                    {n.qty && <span className="text-neutral-500"> · {n.qty}</span>}
                  </span>
                  {onList.has(n.name.toLowerCase()) && <span className="text-xs font-medium text-neutral-500">On the list</span>}
                </li>
              ))}
            </ul>
            {missing.length > 0 ? (
              <Button icon={Plus} onClick={() => animate(() => actions.addManyToList(missing.map((m) => m.name), "recipe"))} className="mt-1">
                Add {missing.length} missing to list
              </Button>
            ) : (
              <p className="px-2 pt-1 pb-2 text-sm text-neutral-600">Everything you need is on the list.</p>
            )}
          </div>
        </section>
      )}
    </>
  );

  return (
    <div className="px-5 pt-12 pb-36 lg:px-0 lg:pt-5 lg:pb-10">
      <div className="mb-6 flex items-center justify-between lg:justify-start lg:gap-4">
        <button type="button" onClick={() => router.back()} aria-label="Back" className="flex size-11 items-center justify-center rounded-full bg-surface text-fg">
          <ChevronLeft size={20} strokeWidth={2} aria-hidden />
        </button>
        <div className="flex items-center gap-2">
          <SourceBadge recipe={recipe} className="bg-transparent" />
          {saved && (
            <>
              <Link href={`/recipes/new?edit=${recipe.id}`} aria-label="Edit recipe" className="press flex size-11 items-center justify-center rounded-full bg-surface text-fg">
                <Pencil size={18} strokeWidth={2} aria-hidden />
              </Link>
              <button type="button" onClick={() => setDeleting(true)} aria-label="Delete recipe" className="press flex size-11 items-center justify-center rounded-full bg-surface text-red-600">
                <Trash2 size={18} strokeWidth={2} aria-hidden />
              </button>
            </>
          )}
        </div>
      </div>
      {!saved && (
        <div className="mb-5 flex flex-col gap-2.5 rounded-card bg-surface p-4 lg:max-w-[620px] lg:flex-row lg:items-center lg:p-3 lg:pl-5">
          <p className="text-sm text-neutral-600 lg:flex-1">
            {limit ? "That's all the ideas for today. Save this one or come back tomorrow." : "Not saved yet. Save it to keep it in your recipes."}
          </p>
          <div className="flex gap-2.5">
            <Button icon={Bookmark} onClick={save} className="flex-1 px-3 text-[15px] whitespace-nowrap lg:w-auto lg:flex-none lg:px-6">
              Save recipe
            </Button>
            <Button variant="secondary" icon={RefreshCw} onClick={tryAnother} disabled={limit} className="flex-1 bg-canvas px-3 text-[15px] whitespace-nowrap lg:w-auto lg:flex-none lg:px-6">
              Try another
            </Button>
          </div>
        </div>
      )}
      <div className="lg:grid lg:grid-cols-[minmax(0,620px)_minmax(0,460px)] lg:items-start lg:gap-5">
        <div>
          {hero}
          <div className="hidden lg:block">{steps}</div>
        </div>
        <div>
          {ingredients}
          <div className="lg:hidden">{steps}</div>
        </div>
      </div>
      {saved && (
        <DeleteRecipeSheet
          recipe={recipe}
          open={deleting}
          onClose={() => setDeleting(false)}
          onConfirm={() => {
            setDeleting(false);
            router.push("/recipes");
            afterSheet(() => actions.deleteRecipe(recipe.id));
          }}
        />
      )}
    </div>
  );
}

function DeleteRecipeSheet({ recipe, open, onClose, onConfirm }) {
  return (
    <Sheet open={open} onClose={onClose} label="Delete recipe">
      <div className="flex w-full flex-col gap-2 text-center">
        <h2 className="text-[22px] leading-7 font-semibold tracking-[-0.01em]">Delete {recipe.title}?</h2>
        <p className="text-[15px] text-neutral-600">It leaves your recipes. You can undo right after.</p>
      </div>
      <div className="flex w-full flex-col gap-2.5">
        <Button onClick={onConfirm} className="bg-red-600 active:bg-red-700">
          Delete recipe
        </Button>
        <Button variant="secondary" onClick={onClose} className="bg-canvas">
          Keep it
        </Button>
      </div>
    </Sheet>
  );
}

function SectionTitle({ title, count }) {
  return (
    <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
      {title}
      <span className="rounded-full border border-neutral-200 px-2 text-xs leading-5 font-medium text-neutral-600 lg:hidden">{count}</span>
    </h2>
  );
}
