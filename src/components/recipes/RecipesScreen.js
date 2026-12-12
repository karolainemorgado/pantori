"use client";

import { startTransition, useEffect, useRef, useState, ViewTransition } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChefHat, Plus, ScanLine, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { CircleButton } from "@/components/ui/CircleButton";
import { EmptyShapes } from "@/components/ui/EmptyShapes";
import { FilterChip } from "@/components/ui/FilterChip";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { generateRecipes, matchRecipe, RecipeError, pickFirstItems } from "@/lib/ai/recipes";
import { expiryLabel, TONE_CLASSES, toneFor } from "@/lib/expiry";
import { usePantry } from "@/lib/store/PantryStore";
import { cn } from "@/lib/cn";
import { CountUp } from "@/components/ui/CountUp";
import { animate, rowStyle } from "@/lib/motion";

// Recipes: ideias para o que vence primeiro, com filtro "Under 20 min".
export function RecipesScreen() {
  const { items, recipes, ready, today, actions } = usePantry();
  const simulate = useSearchParams().get("simulate") || undefined;
  const [state, setState] = useState("idle"); // idle | loading | limit | empty
  const [filter, setFilter] = useState("all");
  const round = useRef(0);
  const started = useRef(false);

  async function generate() {
    animate(() => setState("loading"));
    try {
      const list = await generateRecipes(items, { simulate, round: round.current++ });
      animate(() => {
        actions.setRecipes(list);
        setState("idle");
      });
    } catch (e) {
      setState(e instanceof RecipeError ? e.kind : "limit");
    }
  }

  // Primeira visita: gera sozinho. Despensa vazia demais: mostra o aviso sem gerar.
  useEffect(() => {
    if (!ready || started.current) return;
    started.current = true;
    if (items.length < 3) setState("empty"); // eslint-disable-line react-hooks/set-state-in-effect
    else if (recipes.length === 0 || simulate) generate();
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return null;
  const first = pickFirstItems(items, today);
  const shown = recipes.filter((r) => filter === "all" || r.minutes < 20);

  const header = (
    <div className="leading-tight">
      <h1 className="text-[30px] font-semibold tracking-[-0.02em] lg:text-[40px]">Recipes</h1>
      <p className="mt-0.5 text-sm font-medium text-neutral-500">Ideas that use what expires first</p>
    </div>
  );

  const cards = (
    <ul className="mt-4 flex flex-col gap-3 lg:grid lg:grid-cols-3 lg:gap-4">
      {shown.map((r, n) => (
        <li key={r.id} className="enter-rise vt-row" style={{ "--i": n, ...rowStyle(r.id) }}>
          <RecipeCard recipe={r} items={items} today={today} />
        </li>
      ))}
    </ul>
  );

  let body;
  if (state === "empty" || items.length < 3) body = <TooEmpty />;
  else if (state === "limit")
    body = (
      <>
        <Limit />
        {recipes.length > 0 && <div className="mt-8">{cards}</div>}
      </>
    );
  else if (state === "loading") body = <Generating first={first} />;
  else
    body = (
      <>
        <Hero first={first} count={recipes.length} onGenerate={generate} today={today} />
        <div className="mt-5 flex gap-1.5">
          <FilterChip label="All ideas" active={filter === "all"} onClick={() => animate(() => setFilter("all"))} className="font-medium" />
          <FilterChip label="Under 20 min" active={filter === "quick"} onClick={() => animate(() => setFilter("quick"))} className="font-medium" />
        </div>
        {cards}
      </>
    );

  return (
    <div className="px-5 pt-12 pb-36 lg:px-0 lg:pt-5 lg:pb-10">
      {header}
      <div className="mt-6">{body}</div>
    </div>
  );
}

function Hero({ first, count, onGenerate, today }) {
  return (
    <section aria-label="Using first">
      <div className="relative h-[220px] text-white lg:h-[220px]">
        <NotchedShape variant="hero" initial={{ w: 350, h: 220 }} />
        <div className="relative p-[22px] pr-20 lg:p-7">
          <p className="text-sm font-medium text-powder-200">Using first</p>
          <p className="mt-2 text-[26px] leading-8 font-semibold tracking-[-0.01em] lg:text-[30px]">
            <CountUp value={count} /> {count === 1 ? "idea" : "ideas"} for what
            <br className="lg:hidden" /> expires soonest
          </p>
        </div>
        {first.length > 0 && (
          <ul className="absolute bottom-[22px] left-[22px] flex gap-2 lg:bottom-7 lg:left-7">
            {first.map((i, n) => (
              <li key={i.id} className={cn(n === 2 && "hidden min-[400px]:block")}>
                <Chip variant="onBrand">
                  {i.name}
                  <span className="hidden lg:inline">&nbsp;· {expiryLabel(i.expiresOn, today).toLowerCase()}</span>
                </Chip>
              </li>
            ))}
          </ul>
        )}
        <CircleButton icon={Sparkles} size={62} tone="brand" label="Generate others" onClick={onGenerate} className="absolute right-0 bottom-0" />
      </div>
      <button type="button" onClick={onGenerate} className="mt-2 block w-full pr-2 text-right text-[13px] font-medium text-brand">
        Generate others
      </button>
    </section>
  );
}

function Bar({ have, total }) {
  return (
    <div className="flex gap-1" aria-label={`${have} of ${total} ingredients at home`}>
      {Array.from({ length: total }, (_, n) => (
        <span key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
          {n < have && <span className="bar-fill block h-full rounded-full bg-brand" style={{ "--i": n }} />}
        </span>
      ))}
    </div>
  );
}

export function AiBadge({ className }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-powder-50 px-2.5 py-1 text-xs font-medium text-brand", className)}>
      <Sparkles size={12} strokeWidth={2} aria-hidden /> AI-generated recipe
    </span>
  );
}

export function UseTag({ name, expiresOn, today }) {
  const t = TONE_CLASSES[toneFor(expiresOn, today)];
  return <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", t.tile, t.text)}>{name}</span>;
}

function RecipeCard({ recipe, items, today }) {
  const { have, usesFirst } = matchRecipe(recipe, items, today);
  const total = recipe.ingredients.length;
  return (
    <ViewTransition name={`recipe-${recipe.id}`} share="morph" default="none">
      <Link href={`/recipes/view?id=${recipe.id}`} className="press block h-full rounded-card bg-surface p-4 lg:p-5">
        <div className="flex items-start justify-between lg:relative lg:h-[132px] lg:overflow-hidden lg:rounded-xl lg:bg-powder-50 lg:p-3">
          <span aria-hidden className="absolute -right-6 -bottom-12 hidden size-36 rounded-full bg-powder-100 lg:block" />
          <span className="flex size-12 items-center justify-center rounded-[14px] bg-powder-50 text-fg lg:absolute lg:inset-0 lg:m-auto lg:bg-transparent">
            <ChefHat size={24} strokeWidth={2} aria-hidden />
          </span>
          <AiBadge className="lg:relative lg:order-first lg:bg-surface" />
        </div>
        <h2 className="mt-4 text-lg leading-6 font-semibold">{recipe.title}</h2>
        <p className="mt-1 text-sm text-neutral-600">
          {recipe.minutes} min · {have.length} of {total} ingredients at home
        </p>
        <div className="mt-3">
          <Bar have={have.length} total={total} />
        </div>
        {usesFirst.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-neutral-500">Uses first</span>
            {usesFirst.map((h) => (
              <UseTag key={h.name} name={h.item.name} expiresOn={h.item.expiresOn} today={today} />
            ))}
          </div>
        )}
      </Link>
    </ViewTransition>
  );
}

function Generating({ first }) {
  const names = first.map((i) => i.name.toLowerCase());
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
  return (
    <div className="flex flex-col items-center text-center">
      <EmptyShapes className="mt-4 size-[132px] animate-pulse" />
      <h2 className="mt-6 text-[22px] leading-7 font-semibold tracking-[-0.01em]">
        Finding ideas for what
        <br />
        expires first…
      </h2>
      {list && <p className="mt-2 text-sm text-neutral-600">Looking at {list}.</p>}
      <div className="mt-7 flex w-full flex-col gap-3 lg:grid lg:grid-cols-3">
        {[0, 1].map((n) => (
          <div key={n} className="rounded-card bg-surface p-4" aria-hidden>
            <div className="flex justify-between">
              <span className="size-12 rounded-[14px] bg-powder-50" />
              <span className="h-5 w-32 rounded-full bg-neutral-100" />
            </div>
            <div className="mt-5 h-4 w-3/4 rounded-full bg-neutral-100" />
            <div className="mt-3 h-3 w-1/2 rounded-full bg-neutral-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Notice({ title, text, children }) {
  return (
    <div className="flex flex-col lg:max-w-[560px]">
      <div className="relative h-[230px] overflow-hidden rounded-card bg-powder-50">
        <span aria-hidden className="absolute -top-16 -right-16 size-52 rounded-full bg-powder-100" />
        <EmptyShapes className="absolute inset-0 m-auto size-[132px] opacity-50" />
        <span className="absolute top-[30px] right-[78px] flex size-11 items-center justify-center rounded-full bg-surface text-fg">
          <ChefHat size={20} strokeWidth={2} aria-hidden />
        </span>
      </div>
      <h2 className="mt-7 text-[26px] leading-8 font-semibold tracking-[-0.01em]">
        {title[0]}
        <br />
        {title[1]}
      </h2>
      <p className="mt-2 text-[15px] leading-[22px] text-neutral-600">{text}</p>
      {children && <div className="mt-8 flex flex-col gap-2.5">{children}</div>}
    </div>
  );
}

function TooEmpty() {
  return (
    <Notice title={["Add a few more", "things first"]} text="Recipes are built from what you have at home. With a few more items in the pantry, we can suggest ideas.">
      <Button as={Link} href="/add/receipt" icon={ScanLine}>
        Scan receipt
      </Button>
      <Button as={Link} href="/add/manual" variant="secondary" icon={Plus}>
        Add manually
      </Button>
    </Notice>
  );
}

function Limit() {
  return (
    <Notice
      title={["Recipe ideas are", "resting for today"]}
      text="You've used today's ideas. New ones come back tomorrow. The recipes you already opened are still here."
    />
  );
}
