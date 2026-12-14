import { daysUntil } from "./expiry";
import { PLACE_LABEL } from "./format";

// Ordenar e filtrar a despensa. Padrão: por categoria (o app é um inventário, não só validade).

export const SORTS = [
  { id: "category", label: "Category", hint: "By food type" },
  { id: "expiry", label: "Expiry date", hint: "Soonest first" },
  { id: "name", label: "Name", hint: "A to Z" },
  { id: "location", label: "Location", hint: "Fridge, pantry, freezer" },
  { id: "recent", label: "Recently added", hint: "Newest first" },
];

export const SORT_SHORT = { category: "Category", expiry: "Expiry", name: "A to Z", location: "Location", recent: "Recent" };

export const SHOW_ONLY = [
  { id: "expired", label: "Expired" },
  { id: "week", label: "Expires this week" },
  { id: "estimated", label: "Estimated date" },
];

// Grupos de categoria que a pessoa vê (as categorias internas são mais finas).
export const CATEGORY_GROUPS = [
  { id: "dairy", label: "Dairy & eggs", cats: ["dairy", "eggs"] },
  { id: "produce", label: "Fruit & veg", cats: ["greens", "vegetables", "fruit"] },
  { id: "meat", label: "Meat & fish", cats: ["meat", "fish"] },
  { id: "bakery", label: "Bakery", cats: ["bakery"] },
  { id: "grains", label: "Grains & pasta", cats: ["grains"] },
  { id: "cans", label: "Beans & cans", cats: ["legumes", "canned"] },
  { id: "snacks", label: "Snacks", cats: ["snacks"] },
  { id: "other", label: "Other", cats: ["other"] },
];

export const groupOf = (category) => CATEGORY_GROUPS.find((g) => g.cats.includes(category)) ?? CATEGORY_GROUPS.at(-1);

const bySoonest = (a, b) => a.expiresOn - b.expiresOn;
const byName = (a, b) => a.name.localeCompare(b.name);

// Filtro "Show only": as opções somam (ou). Categoria: grupos marcados (ou). Os dois juntos: e.
export function applyFilters(items, { show, cats }, today) {
  return items.filter((i) => {
    const d = daysUntil(i.expiresOn, today);
    if (show.length) {
      const ok = (show.includes("expired") && d < 0) || (show.includes("week") && d >= 0 && d <= 7) || (show.includes("estimated") && i.estimated);
      if (!ok) return false;
    }
    if (cats.length && !cats.includes(groupOf(i.category).id)) return false;
    return true;
  });
}

// Lista em grupos, conforme a ordem escolhida.
export function groupItems(items, sort, today) {
  const d = (i) => daysUntil(i.expiresOn, today);
  if (sort === "expiry") {
    const s = [...items].sort(bySoonest);
    return [
      { title: "Expired", items: s.filter((i) => d(i) < 0) },
      { title: "Use first", items: s.filter((i) => d(i) >= 0 && d(i) <= 7) },
      { title: "Later", items: s.filter((i) => d(i) > 7) },
    ].filter((g) => g.items.length);
  }
  if (sort === "name") return [{ title: "A to Z", items: [...items].sort(byName) }];
  if (sort === "location") {
    return ["fridge", "pantry", "freezer"]
      .map((p) => ({ title: PLACE_LABEL[p], items: items.filter((i) => i.place === p).sort(bySoonest) }))
      .filter((g) => g.items.length);
  }
  if (sort === "recent") {
    const s = [...items].sort((a, b) => b.addedOn - a.addedOn);
    const week = today.getTime() - 7 * 86400000;
    return [
      { title: "This week", items: s.filter((i) => i.addedOn.getTime() >= week) },
      { title: "Earlier", items: s.filter((i) => i.addedOn.getTime() < week) },
    ].filter((g) => g.items.length);
  }
  return CATEGORY_GROUPS.map((g) => ({ title: g.label, items: items.filter((i) => g.cats.includes(i.category)).sort(bySoonest) })).filter(
    (g) => g.items.length,
  );
}
