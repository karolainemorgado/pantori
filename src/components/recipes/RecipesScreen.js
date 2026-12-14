"use client";

import { useState, ViewTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, ChefHat, Plus, ScanLine, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { CircleButton } from "@/components/ui/CircleButton";
import { EmptyShapes } from "@/components/ui/EmptyShapes";
import { FilterChip } from "@/components/ui/FilterChip";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { generateRecipe, matchRecipe, RecipeError, pickFirstItems } from "@/lib/ai/recipes";
import { TONE_CLASSES, toneFor } from "@/lib/expiry";
import { usePantry } from "@/lib/store/PantryStore";
import { cn } from "@/lib/cn";
import { animate, rowStyle } from "@/lib/motion";
import { recipePhoto } from "@/lib/foodPhotos";
import { useWhiteTone } from "@/lib/useTone";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "own", label: "Mine" },
  { id: "ai", label: "From AI" },
  { id: "quick", label: "Under 20 min" },
];

// Recipes: as receitas salvas da casa (próprias e geradas). O app começa sem receitas de IA;
// a pessoa pede uma ao hero, e ela só entra na lista se for salva.
export function RecipesScreen() {
  const { items, recipes, ready, today, actions } = usePantry();
  const router = useRouter();
  const simulate = useSearchParams().get("simulate") || undefined;
  const [state, setState] = useState("idle"); // idle | loading | limit | empty
  const [filter, setFilter] = useState("all");
  useWhiteTone();

  if (!ready) return null;
  const first = pickFirstItems(items, today);
  const shown = recipes.filter(
    (r) => filter === "all" || (filter === "quick" ? r.minutes < 20 : r.source === filter),
  );
  const counts = {
    all: recipes.length,
    own: recipes.filter((r) => r.source === "own").length,
    ai: recipes.filter((r) => r.source === "ai").length,
    quick: recipes.filter((r) => r.minutes < 20).length,
  };

  async function generate() {
    if (items.length < 3) return setState("empty");
    animate(() => setState("loading"));
    try {
      const recipe = await generateRecipe(items, { simulate, round: nextRound() });
      actions.setGenerated(recipe);
      router.push(`/recipes/view?id=${recipe.id}`);
    } catch (e) {
      setState(e instanceof RecipeError ? e.kind : "limit");
    }
  }

  const header = (
    <div className="flex items-center justify-between">
      <div className="leading-tight">
        <h1 className="text-[30px] font-semibold tracking-[-0.02em] lg:text-[40px]">Recipes</h1>
        <p className="mt-0.5 text-sm text-neutral-600">Your recipes and ideas from your pantry</p>
      </div>
      <CircleButton href="/recipes/new" icon={Plus} size={44} label="New recipe" className="relative z-10 lg:hidden" />
      <Link href="/recipes/new" className="press hidden h-13 items-center gap-1.5 rounded-full bg-surface px-5 text-sm font-semibold text-fg lg:inline-flex">
        <Plus size={20} strokeWidth={2} aria-hidden />
        New recipe
      </Link>
    </div>
  );

  if (state === "loading") {
    return (
      <Page>
        {header}
        <div className="mt-6">
          <Generating first={first} />
        </div>
      </Page>
    );
  }

  let top;
  if (state === "empty") top = <TooEmpty />;
  else if (state === "limit") top = <Limit />;
  else top = <Hero first={first} onGenerate={generate} />;

  return (
    <Page>
      {header}
      <div className={cn(state === "idle" ? "mt-[60px] lg:mt-[72px]" : "mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-5")}>{top}</div>
      {recipes.length === 0 ? (
        <NoRecipes />
      ) : (
        <>
          <div className="mt-7 flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-[-0.01em] lg:text-[22px]">Saved recipes</h2>
          </div>
          <div className="mt-3 flex gap-1.5 overflow-x-auto">
            {FILTERS.map((f) => (
              <FilterChip
                key={f.id}
                label={f.label}
                count={f.id === "all" ? undefined : counts[f.id]}
                active={filter === f.id}
                onClick={() => animate(() => setFilter(f.id))}
                className="font-medium whitespace-nowrap"
              />
            ))}
          </div>
          {shown.length === 0 ? (
            <p className="mt-6 text-[15px] text-neutral-600">No saved recipes here yet.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3 lg:grid lg:grid-cols-3 lg:gap-5">
              {shown.map((r, n) => (
                <li key={r.id} className="enter-rise vt-row" style={{ "--i": n, ...rowStyle(r.id) }}>
                  <RecipeCard recipe={r} items={items} today={today} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Page>
  );
}

// "Try another" pede a próxima receita de exemplo.
let round = 0;
const nextRound = () => round++;

function Page({ children }) {
  return <div className="px-5 pt-12 pb-36 lg:px-0 lg:pt-5 lg:pb-10">{children}</div>;
}

function Hero(props) {
  return (
    <>
      <MobileHero {...props} />
      <WideHero {...props} />
    </>
  );
}

// Desktop: o hero ocupa o grid inteiro, título grande à esquerda e a tábua com ingredientes sobre um círculo claro.
function WideHero({ first, onGenerate }) {
  return (
    <section aria-label="Get a recipe" className="hidden lg:block">
      <div className="relative h-[260px] text-white">
        <NotchedShape variant="wide" size="lg" initial={{ w: 1120, h: 260 }} />
        <img
          src="/food/cutting-board.webp"
          alt=""
          aria-hidden
          draggable={false}
          className="food-float pointer-events-none absolute -top-[60px] right-[99px] w-[261px] select-none"
        />
        <div className="relative px-9 pt-9">
          <p className="text-base font-medium text-powder-200">Cook with what you have</p>
          <p className="mt-2 text-[40px] leading-[48px] font-semibold tracking-[-0.02em]">
            Get a recipe from
            <br />
            what&apos;s in your pantry
          </p>
        </div>
        {first.length > 0 && (
          <ul className="absolute bottom-9 left-9 flex gap-2">
            {first.slice(0, 2).map((i) => (
              <li key={i.id}>
                <Chip variant="onBrand">{i.name}</Chip>
              </li>
            ))}
          </ul>
        )}
        <CircleButton icon={Sparkles} size={72} tone="brand" label="Generate a recipe" onClick={onGenerate} className="absolute right-0 bottom-0" />
      </div>
    </section>
  );
}

function MobileHero({ first, onGenerate }) {
  return (
    <section aria-label="Get a recipe" className="lg:hidden">
      <div className="relative h-[204px] text-white">
        <NotchedShape variant="hero" bump initial={{ w: 350, h: 204 }} />
        <img
          src="/food/cutting-board.webp"
          alt=""
          aria-hidden
          draggable={false}
          className="food-float pointer-events-none absolute -top-[65px] right-0 w-[163px] select-none"
        />
        <div className="relative p-[22px]">
          <p className="text-sm font-medium text-powder-200">Cook with what you have</p>
          <p className="mt-2 max-w-[190px] text-[24px] leading-[30px] font-semibold tracking-[-0.01em]">
            Get a recipe from what&apos;s in your pantry
          </p>
        </div>
        {first.length > 0 && (
          <ul className="absolute bottom-[22px] left-[22px] flex gap-2">
            {first.slice(0, 2).map((i) => (
              <li key={i.id}>
                <Chip variant="onBrand">{i.name}</Chip>
              </li>
            ))}
          </ul>
        )}
        <CircleButton icon={Sparkles} size={62} tone="brand" label="Generate a recipe" onClick={onGenerate} className="absolute right-0 bottom-0" />
      </div>
    </section>
  );
}

export function OwnBadge({ className }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-fg", className)}>
      <User size={12} strokeWidth={2} aria-hidden /> Your recipe
    </span>
  );
}

export function SourceBadge({ recipe, className }) {
  return recipe.source === "own" ? <OwnBadge className={className} /> : <AiBadge className={className} />;
}

// Card Warm: texto à esquerda (selo, título, tempo, o que falta) e foto recortada à direita,
// sobre uma elipse azul. Receita sem foto mostra o ícone num disco branco.
function RecipeCard({ recipe, items, today }) {
  const { have, need, usesFirst, ready } = matchRecipe(recipe, items, today);
  const total = recipe.ingredients.length;
  const own = recipe.source === "own";
  const Icon = own ? BookOpen : ChefHat;
  const photo = recipePhoto(recipe);
  return (
    <ViewTransition name={`recipe-${recipe.id}`} share="morph" default="none">
      <Link href={`/recipes/view?id=${recipe.id}`} className="press relative flex h-full min-h-[172px] overflow-hidden rounded-card bg-surface">
        <span aria-hidden className="breathe breathe-0 absolute top-1/2 -right-12 size-[168px] -translate-y-1/2 rounded-full bg-powder-200" />
        {photo ? (
          <img
            src={photo}
            alt=""
            aria-hidden
            draggable={false}
            className="pointer-events-none absolute top-1/2 -right-3 w-[150px] -translate-y-1/2 select-none"
          />
        ) : (
          <span aria-hidden className="absolute top-1/2 right-7 flex size-[72px] -translate-y-1/2 items-center justify-center rounded-full bg-white text-ultramar-700">
            <Icon size={30} strokeWidth={2} />
          </span>
        )}
        <div className="relative w-[60%] p-[18px] lg:p-5">
          <SourceBadge recipe={recipe} />
          <h2 className="mt-2.5 text-lg leading-6 font-semibold">{recipe.title}</h2>
          <p className="mt-1 text-sm text-neutral-600">
            {recipe.minutes} min · {have.length} of {total} at home
          </p>
          {ready ? (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-neutral-500">Ready</span>
              <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">You have everything</span>
            </div>
          ) : own ? (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-neutral-500">To buy</span>
              {need.slice(0, 2).map((n) => (
                <span key={n.name} className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-fg">
                  {n.name}
                </span>
              ))}
              {need.length > 2 && <span className="text-xs text-neutral-500">+{need.length - 2}</span>}
            </div>
          ) : (
            usesFirst.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs text-neutral-500">Uses first</span>
                {usesFirst.slice(0, 3).map((h) => (
                  <UseTag key={h.name} name={h.item.name} expiresOn={h.item.expiresOn} today={today} />
                ))}
              </div>
            )
          )}
        </div>
      </Link>
    </ViewTransition>
  );
}

function NoRecipes() {
  return (
    <section className="mt-8 flex flex-col items-center rounded-card bg-surface px-6 py-8 text-center lg:mx-auto lg:max-w-[560px]">
      <EmptyShapes className="size-[110px]" />
      <h2 className="mt-5 text-[22px] leading-7 font-semibold tracking-[-0.01em]">No recipes yet</h2>
      <p className="mt-2 max-w-72 text-[15px] leading-[22px] text-neutral-600">
        Save the ones you love, or get one from what&apos;s in your pantry.
      </p>
      <Button as={Link} href="/recipes/new" variant="secondary" icon={Plus} className="mt-6 bg-canvas">
        Add your own recipe
      </Button>
    </section>
  );
}

export function AiBadge({ className }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-powder-50 px-2.5 py-1 text-xs font-medium text-brand", className)}>
      <Sparkles size={12} strokeWidth={2} aria-hidden /> AI-generated
    </span>
  );
}

export function UseTag({ name, expiresOn, today }) {
  const t = TONE_CLASSES[toneFor(expiresOn, today)];
  return <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", t.tile, t.text)}>{name}</span>;
}

function Generating({ first }) {
  const names = first.map((i) => i.name.toLowerCase());
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
  return (
    <div className="flex flex-col items-center text-center">
      <EmptyShapes className="mt-4 size-[132px] animate-pulse" />
      <h2 className="mt-6 text-[22px] leading-7 font-semibold tracking-[-0.01em]">
        Cooking up an idea
        <br />
        from your pantry…
      </h2>
      {list && <p className="mt-2 text-sm text-neutral-600">Looking at {list}.</p>}
      <div className="mt-7 flex w-full flex-col gap-3 lg:grid lg:max-w-[620px] lg:grid-cols-1">
        {[0].map((n) => (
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
      text="You've used today's ideas. New ones come back tomorrow. Your saved recipes are all still here."
    />
  );
}
