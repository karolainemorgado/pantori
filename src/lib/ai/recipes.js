// Ideias de receita a partir do que vence primeiro.
// Por enquanto devolve receitas de exemplo (as três do Figma). A geração de verdade
// (Gemini Flash, como o brief define) entra numa rota de servidor quando a Karol confirmar.
// Os passos de "Spinach and cheddar omelette" e "Chicken fried rice" são texto de exemplo,
// só para a demo ter algo para abrir; o Figma só detalha a primeira receita.

import { daysUntil } from "@/lib/expiry";

export class RecipeError extends Error {
  constructor(kind) {
    super(kind);
    this.kind = kind; // "limit" | "empty"
  }
}

// key: palavra procurada no nome dos itens da despensa.
const SAMPLES = [
  {
    id: "creamy-chicken-spinach-pasta",
    title: "Creamy chicken and spinach pasta",
    minutes: 25,
    ingredients: [
      { name: "Spinach", key: "spinach" },
      { name: "Whole milk", key: "milk" },
      { name: "Chicken thighs", key: "chicken" },
      { name: "Cheddar", key: "cheddar" },
      { name: "Butter", key: "butter" },
      { name: "Pasta", key: "pasta" },
      { name: "Parmesan", key: "parmesan" },
    ],
    steps: [
      "Cook the pasta in salted water. Keep a cup of the cooking water.",
      "Brown the chicken in butter until golden.",
      "Stir in the milk and cheddar, then the spinach until it wilts.",
      "Toss with the pasta, loosening with a little pasta water.",
    ],
  },
  {
    id: "spinach-cheddar-omelette",
    title: "Spinach and cheddar omelette",
    minutes: 15,
    ingredients: [
      { name: "Eggs", key: "egg" },
      { name: "Spinach", key: "spinach" },
      { name: "Cheddar", key: "cheddar" },
      { name: "Whole milk", key: "milk" },
      { name: "Butter", key: "butter" },
    ],
    steps: [
      "Whisk the eggs with a splash of milk and a pinch of salt.",
      "Wilt the spinach in a pan with a little butter.",
      "Pour in the eggs and cook gently until almost set.",
      "Add the cheddar, fold and serve.",
    ],
  },
  {
    id: "chicken-fried-rice",
    title: "Chicken fried rice",
    minutes: 18,
    ingredients: [
      { name: "Basmati rice", key: "rice" },
      { name: "Chicken thighs", key: "chicken" },
      { name: "Eggs", key: "egg" },
      { name: "Frozen peas", key: "peas" },
      { name: "Soy sauce", key: "soy" },
      { name: "Spring onions", key: "onion" },
    ],
    steps: [
      "Cook the rice and spread it out to cool.",
      "Fry the chicken in small pieces until cooked through.",
      "Push it aside, scramble the eggs, then add the peas.",
      "Add the rice and soy sauce and stir fry until hot. Top with spring onions.",
    ],
  },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// O que vence primeiro (hoje até 7 dias, sem os vencidos), no máximo 3.
export function pickFirstItems(items, today) {
  return items
    .map((i) => ({ ...i, days: daysUntil(i.expiresOn, today) }))
    .filter((i) => i.days >= 0 && i.days <= 7)
    .sort((a, b) => a.days - b.days)
    .slice(0, 3);
}

export async function generateRecipes(items, { simulate, round = 0 } = {}) {
  await wait(2200);
  if (simulate === "limit") throw new RecipeError("limit");
  if (items.length < 3) throw new RecipeError("empty");
  // "Generate others" gira a ordem, até a geração de verdade existir.
  const n = round % SAMPLES.length;
  return [...SAMPLES.slice(n), ...SAMPLES.slice(0, n)];
}

// Liga cada ingrediente a um item da despensa (o que vence primeiro ganha).
export function matchRecipe(recipe, items, today) {
  const sorted = [...items].sort((a, b) => a.expiresOn - b.expiresOn);
  const have = [];
  const need = [];
  for (const ing of recipe.ingredients) {
    const re = new RegExp(`\\b${ing.key}`, "i");
    const item = sorted.find((i) => re.test(i.name) && !/coconut|oat/i.test(i.name));
    if (item) have.push({ ...ing, item, days: daysUntil(item.expiresOn, today) });
    else need.push(ing);
  }
  const usesFirst = have.filter((h) => h.days >= 0 && h.days <= 7).sort((a, b) => a.days - b.days);
  return { have, need, usesFirst };
}
