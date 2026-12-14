// Categoria e validade sugerida, para preencher o que a pessoa não digitou.
// Toda validade sugerida aparece como Estimated e pode ser trocada.

export const CATEGORY_LABEL = {
  dairy: "Dairy",
  eggs: "Eggs",
  vegetables: "Vegetables",
  greens: "Leafy greens",
  fruit: "Fruit",
  meat: "Meat",
  fish: "Fish",
  grains: "Grains",
  bakery: "Bakery",
  snacks: "Snacks",
  legumes: "Legumes",
  canned: "Canned",
  other: "Other",
};

const KEYWORDS = [
  ["other", /(oat|almond|soy|coconut|rice) milk|\boil\b/],
  ["eggs", /\begg/],
  ["dairy", /milk|yog(h)?urt|cheese|cheddar|butter|cream|kefir|mozzarella|parmesan/],
  ["greens", /spinach|lettuce|salad|kale|rocket|arugula|herb|basil|parsley|coriander/],
  ["vegetables", /carrot|onion|potato|tomato|pepper|broccoli|cucumber|zucchini|courgette|garlic|mushroom|cabbage|leek/],
  ["fruit", /apple|banana|orange|lemon|lime|pear|grape|berr|melon|peach|plum|kiwi|mango|avocado/],
  ["fish", /fish|salmon|tuna|cod|shrimp|prawn|sardine/],
  ["meat", /chicken|beef|pork|turkey|ham|bacon|sausage|mince|steak|lamb/],
  ["bakery", /bread|loaf|baguette|croissant|bun|roll|sourdough|tortilla|wrap/],
  ["grains", /rice|pasta|spaghetti|flour|oat|cereal|quinoa|couscous|noodle/],
  ["legumes", /bean|chickpea|lentil|pea\b|peas/],
  ["canned", /soup|canned|tin\b|tomato sauce/],
  ["snacks", /cookie|biscuit|chocolate|chips|crisps|cracker|nuts/],
];

export function guessCategory(name) {
  const n = (name ?? "").toLowerCase();
  for (const [cat, re] of KEYWORDS) if (re.test(n)) return cat;
  return "other";
}

// Dias de validade sugeridos por categoria e local (conservadores, sempre editáveis).
const DAYS = {
  dairy: { fridge: 7, pantry: 2, freezer: 60 },
  eggs: { fridge: 21, pantry: 14, freezer: 120 },
  greens: { fridge: 4, pantry: 1, freezer: 90 },
  vegetables: { fridge: 7, pantry: 5, freezer: 90 },
  fruit: { fridge: 7, pantry: 4, freezer: 90 },
  meat: { fridge: 2, pantry: 0, freezer: 90 },
  fish: { fridge: 2, pantry: 0, freezer: 90 },
  bakery: { fridge: 5, pantry: 3, freezer: 60 },
  grains: { fridge: 180, pantry: 180, freezer: 180 },
  legumes: { fridge: 5, pantry: 365, freezer: 180 },
  canned: { fridge: 4, pantry: 365, freezer: 90 },
  snacks: { fridge: 30, pantry: 60, freezer: 90 },
  other: { fridge: 7, pantry: 30, freezer: 90 },
};

// Local mais provável para a categoria.
const DEFAULT_PLACE = {
  dairy: "fridge", eggs: "fridge", greens: "fridge", vegetables: "fridge", fruit: "pantry",
  meat: "fridge", fish: "fridge", bakery: "pantry", grains: "pantry", legumes: "pantry",
  canned: "pantry", snacks: "pantry", other: "pantry",
};

export function defaultPlace(category) {
  return DEFAULT_PLACE[category] ?? "pantry";
}

export function suggestExpiry(category, place, today) {
  const days = DAYS[category]?.[place] ?? 7;
  const d = new Date(today);
  d.setDate(d.getDate() + days);
  return d;
}
