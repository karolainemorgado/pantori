// Fotos recortadas (public/food) só para receitas e heroes; itens da despensa ficam com ícone.
const PHOTOS = [
  [/lentil|soup/i, "/food/soup.webp"],
  [/pancake/i, "/food/pancakes.webp"],
  [/pasta|spaghetti|penne/i, "/food/pasta.webp"],
];

export function recipePhoto(recipe) {
  const t = recipe?.title ?? "";
  return PHOTOS.find(([re]) => re.test(t))?.[1] ?? null;
}
