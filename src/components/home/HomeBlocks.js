"use client";

import Link from "next/link";
import { BookOpen, Check, ChefHat, ChevronRight, ListChecks, Sparkles } from "lucide-react";
import { FoodIcon } from "@/components/ui/FoodIcon";
import { matchRecipe } from "@/lib/ai/recipes";
import { guessCategory } from "@/lib/food";
import { recipePhoto } from "@/lib/foodPhotos";
import { cn } from "@/lib/cn";

// Linha "Shopping list": miniaturas do que falta comprar, empilhadas, e quantos itens.
export function ShoppingRow({ list, lg, className }) {
  const toBuy = list.filter((l) => !l.checked);
  const thumbs = toBuy.slice(0, 3);
  return (
    <Link
      href="/list"
      className={cn(
        "press flex items-center gap-3.5 rounded-block bg-brand-subtle pr-3 pl-3",
        lg ? "h-[84px] rounded-card pl-4" : "h-[68px]",
        className,
      )}
    >
      {thumbs.length > 0 && (
        <span className="flex shrink-0" aria-hidden>
          {thumbs.map((t, n) => (
            <span
              key={t.id}
              className={cn(
                "flex items-center justify-center rounded-full bg-white text-ultramar-700 ring-2 ring-brand-subtle",
                lg ? "size-11" : "size-9",
                n > 0 && (lg ? "-ml-3" : "-ml-2.5"),
              )}
            >
              <FoodIcon category={guessCategory(t.name)} size={lg ? 20 : 17} />
            </span>
          ))}
        </span>
      )}
      <span className="min-w-0 flex-1 leading-tight">
        <span className={cn("block font-semibold", lg ? "text-lg" : "text-base")}>Shopping list</span>
        <span className={cn("mt-0.5 block text-neutral-600", lg ? "text-sm" : "text-[13px]")}>
          {toBuy.length ? `${toBuy.length} to buy` : "Nothing to buy"}
        </span>
      </span>
      <span className={cn("flex shrink-0 items-center justify-center rounded-full bg-white text-fg", lg ? "size-11" : "size-9")} aria-hidden>
        <ChevronRight size={lg ? 22 : 20} strokeWidth={2} />
      </span>
    </Link>
  );
}

// Ordem do "Cook tonight": prontas primeiro, depois as que pedem menos compras.
function rank(recipes, items, today) {
  return recipes
    .map((r) => ({ recipe: r, match: matchRecipe(r, items, today) }))
    .sort((a, b) => a.match.need.length - b.match.need.length);
}

// Carrossel "Cook tonight": cards baixos, texto à esquerda e foto recortada à direita.
// O último card pede uma receita nova da despensa.
export function CookTonight({ recipes, items, today, lg, className }) {
  const ranked = rank(recipes, items, today).slice(0, lg ? 3 : 4);
  return (
    <section className={className} aria-label="Cook tonight">
      <div className="flex items-center justify-between">
        <h2 className={cn("font-semibold tracking-[-0.01em]", lg ? "text-[22px]" : "text-xl")}>Cook tonight</h2>
        <Link href="/recipes" className="text-sm font-semibold text-brand">
          See all
        </Link>
      </div>
      <ul
        className={cn(
          lg ? "mt-4 grid grid-cols-4 gap-5" : "-mx-5 mt-3 flex snap-x snap-mandatory scroll-px-5 gap-2.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none]",
        )}
      >
        {ranked.map(({ recipe, match }) => (
          <li key={recipe.id} className={cn("snap-start", !lg && "shrink-0")}>
            <RecipeTile recipe={recipe} match={match} lg={lg} />
          </li>
        ))}
        <li className={cn("snap-start", !lg && "shrink-0")}>
          <Link
            href="/recipes"
            className={cn(
              "press relative flex flex-col justify-between overflow-hidden rounded-block bg-ink p-5 text-white",
              lg ? "h-[148px]" : "h-[128px] w-[200px]",
            )}
          >
            <span aria-hidden className="absolute -right-8 -bottom-10 size-28 rounded-full bg-ultramar-700" />
            <Sparkles size={22} strokeWidth={2} className="relative text-powder-200" aria-hidden />
            <span className="relative text-[17px] leading-[22px] font-semibold">
              Get a recipe
              <br />
              from your pantry
            </span>
          </Link>
        </li>
      </ul>
    </section>
  );
}

function RecipeTile({ recipe, match, lg }) {
  const photo = recipePhoto(recipe);
  const ready = match.ready;
  const Icon = recipe.source === "own" ? BookOpen : ChefHat;
  return (
    <Link
      href={`/recipes/view?id=${recipe.id}`}
      className={cn(
        "press relative block overflow-hidden rounded-block",
        ready ? "bg-brand text-white" : "bg-brand-subtle text-fg",
        lg ? "h-[148px]" : "h-[128px] w-[292px]",
      )}
    >
      {/* elipses: uma grande atrás da foto e uma pequena embaixo */}
      <span
        aria-hidden
        className={cn("breathe breathe-0 absolute -top-6 -right-10 size-[150px] rounded-full", ready ? "bg-ultramar-400" : "bg-powder-200")}
      />
      <span
        aria-hidden
        className={cn("breathe breathe-1 absolute -bottom-6 left-[44%] size-12 rounded-full", ready ? "bg-ultramar-500" : "bg-powder-100 mix-blend-multiply")}
      />
      {photo ? (
        <img
          src={photo}
          alt=""
          aria-hidden
          draggable={false}
          className="pointer-events-none absolute top-1/2 -right-4 w-[148px] -translate-y-1/2 select-none"
        />
      ) : (
        <span
          aria-hidden
          className={cn("absolute top-1/2 right-6 flex size-16 -translate-y-1/2 items-center justify-center rounded-full bg-white", ready ? "text-brand" : "text-ultramar-700")}
        >
          <Icon size={28} strokeWidth={2} />
        </span>
      )}
      <span className="relative flex h-full w-[58%] flex-col justify-between p-[18px]">
        <span>
          <span className="line-clamp-2 block text-[17px] leading-[22px] font-semibold">{recipe.title}</span>
          <span className={cn("mt-1 block text-[13px]", ready ? "text-powder-200" : "text-neutral-600")}>
            {recipe.minutes} min{recipe.serves ? ` · Serves ${recipe.serves}` : ""}
          </span>
        </span>
        <span className={cn("flex items-center gap-1.5 text-[13px] font-semibold", ready ? "text-white" : "text-ultramar-700")}>
          {ready ? <Check size={16} strokeWidth={2.4} aria-hidden /> : <ListChecks size={16} strokeWidth={2} aria-hidden />}
          {ready ? "Ready to cook" : `Need ${match.need.length} ${match.need.length === 1 ? "item" : "items"}`}
        </span>
      </span>
    </Link>
  );
}
