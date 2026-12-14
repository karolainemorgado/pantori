// Receitas: as da casa (criadas pela pessoa) e as geradas pela IA a partir da despensa.
// A geração ainda devolve receitas de exemplo, uma por vez. A geração de verdade
// (Gemini Flash, como o brief define) entra numa rota de servidor quando a Karol confirmar.
// Os passos de "Spinach and cheddar omelette" e "Chicken fried rice" são texto de exemplo.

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
      { name: "Pasta", key: "pasta|spaghetti|penne|fusilli" },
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

// Gera UMA receita com o que vence primeiro. "Try another" pede a próxima.
export async function generateRecipe(items, { simulate, round = 0 } = {}) {
  await wait(2200);
  if (simulate === "limit") throw new RecipeError("limit");
  if (items.length < 3) throw new RecipeError("empty");
  const sample = SAMPLES[round % SAMPLES.length];
  return { ...sample, id: `ai-${sample.id}-${Date.now().toString(36)}`, source: "ai" };
}

// "2 eggs" vira { qty: "2", name: "Eggs" }; "150 g flour" vira { qty: "150 g", name: "Flour" }.
const UNITS = "g|gr|grams?|kg|mg|ml|l|litres?|liters?|tsp|tbsp|cups?|cans?|tins?|cloves?|slices?|pinch|handful|bunch|packs?|bags?|pots?";
export function parseIngredient(text) {
  const t = text.trim().replace(/\s+/g, " ");
  const m = new RegExp(`^(\\d+(?:[.,/]\\d+)?|[½¼¾]|a|an|one|two|three)\\s*(${UNITS})?\\.?\\s+(?:of\\s+)?(.+)$`, "i").exec(t);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  if (!m) return { qty: "", name: cap(t) };
  const qty = [m[1], m[2]].filter(Boolean).join(" ");
  return { qty, name: cap(m[3]) };
}

const norm = (s) => s.toLowerCase().replace(/[^a-z\s]/g, " ").trim();
const singular = (w) => w.replace(/ies$/, "y").replace(/(oes|ches|shes)$/, (m) => m.slice(0, -2)).replace(/([^s])s$/, "$1");
const words = (s) => norm(s).split(/\s+/).filter((w) => w.length >= 3).map(singular);

// Um ingrediente bate com um item da despensa? As de exemplo usam uma chave;
// as da casa comparam a palavra principal (a última): "Milk" bate com "Whole milk".
export function ingredientMatches(ing, itemName) {
  if (/coconut|oat/i.test(itemName) && !/coconut|oat/i.test(ing.name)) return false;
  if (ing.key) return new RegExp(`\\b${ing.key}`, "i").test(itemName);
  const a = words(ing.name);
  const b = words(itemName);
  const headA = a.at(-1);
  const headB = b.at(-1);
  return Boolean((headA && b.includes(headA)) || (headB && a.includes(headB)));
}

// Liga cada ingrediente a um item da despensa (o que vence primeiro ganha).
export function matchRecipe(recipe, items, today) {
  const sorted = [...items].sort((a, b) => a.expiresOn - b.expiresOn);
  const have = [];
  const need = [];
  for (const ing of recipe.ingredients) {
    const item = sorted.find((i) => ingredientMatches(ing, i.name));
    if (item) have.push({ ...ing, item, days: daysUntil(item.expiresOn, today) });
    else need.push(ing);
  }
  const usesFirst = have.filter((h) => h.days >= 0 && h.days <= 7).sort((a, b) => a.days - b.days);
  return { have, need, usesFirst, ready: need.length === 0 };
}
