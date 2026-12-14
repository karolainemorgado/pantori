// Dados de exemplo, iguais aos das telas do Figma (Pantry v4), até o banco existir.
// A validade é guardada como "daqui a N dias", para os exemplos sempre fazerem sentido no dia em que o app abre.

export const MOCK_SEED = [
  { id: "greek-yogurt", name: "Greek yogurt", category: "dairy", quantity: "1 pot", place: "fridge", inDays: -1, addedBy: "Ana", addedDaysAgo: 6, source: "receipt" },
  { id: "whole-milk", name: "Whole milk", category: "dairy", quantity: "1 carton", place: "fridge", inDays: 0, addedBy: "Lucas", addedDaysAgo: 5, source: "receipt" },
  { id: "spinach", name: "Spinach", category: "greens", quantity: "1 bag", place: "fridge", inDays: 0, addedBy: "Lucas", addedDaysAgo: 5, source: "receipt" },
  { id: "chicken-thighs", name: "Chicken thighs", category: "meat", quantity: "500 g", place: "fridge", inDays: 1, addedBy: "Lucas", addedDaysAgo: 5, source: "receipt" },
  { id: "eggs", name: "Eggs", category: "eggs", quantity: "6", place: "fridge", inDays: 3, estimated: true, addedBy: "Ana", addedDaysAgo: 5, source: "receipt" },
  { id: "sourdough", name: "Sourdough bread", category: "bakery", quantity: "1 loaf", place: "pantry", inDays: 3, estimated: true, addedBy: "Ana", addedDaysAgo: 2, source: "manual" },
  { id: "cheddar", name: "Cheddar", category: "dairy", quantity: "200 g", place: "fridge", inDays: 9, addedBy: "Lucas", addedDaysAgo: 5, source: "receipt" },
  { id: "basmati", name: "Basmati rice", category: "grains", quantity: "½ pack", place: "pantry", inDays: 13, addedBy: "Ana", addedDaysAgo: 20, source: "manual" },
  { id: "salmon", name: "Salmon fillets", category: "fish", quantity: "2", place: "freezer", inDays: 35, estimated: true, addedBy: "Lucas", addedDaysAgo: 5, source: "receipt" },
  { id: "peas", name: "Frozen peas", category: "legumes", quantity: "1 bag", place: "freezer", inDays: 80, addedBy: "Ana", addedDaysAgo: 30, source: "manual" },
  { id: "chickpeas", name: "Chickpeas", category: "legumes", quantity: "3 cans", place: "pantry", inDays: 233, addedBy: "Ana", addedDaysAgo: 30, source: "receipt" },
  // Itens que as receitas de exemplo usam (e que mostram "Recently added" na Home).
  { id: "carrots", name: "Carrots", category: "vegetables", quantity: "1 kg", place: "fridge", inDays: 6, addedBy: "Lucas", addedDaysAgo: 1, source: "receipt" },
  { id: "apples", name: "Apples", category: "fruit", quantity: "4", place: "pantry", inDays: 9, addedBy: "Ana", addedDaysAgo: 4, source: "manual" },
  { id: "cream-cheese", name: "Cream cheese", category: "dairy", quantity: "1 tub", place: "fridge", inDays: 15, addedBy: "Ana", addedDaysAgo: 5, source: "receipt" },
  { id: "onions", name: "Onions", category: "vegetables", quantity: "3", place: "pantry", inDays: 20, addedBy: "Lucas", addedDaysAgo: 12, source: "receipt" },
  { id: "garlic", name: "Garlic", category: "vegetables", quantity: "1 bulb", place: "pantry", inDays: 25, addedBy: "Lucas", addedDaysAgo: 12, source: "receipt" },
  { id: "red-lentils", name: "Red lentils", category: "legumes", quantity: "500 g", place: "pantry", inDays: 300, addedBy: "Ana", addedDaysAgo: 25, source: "manual" },
  { id: "flour", name: "Flour", category: "grains", quantity: "1 kg", place: "pantry", inDays: 120, addedBy: "Ana", addedDaysAgo: 25, source: "manual" },
  { id: "butter", name: "Butter", category: "dairy", quantity: "250 g", place: "fridge", inDays: 21, addedBy: "Ana", addedDaysAgo: 8, source: "receipt" },
  { id: "baking-powder", name: "Baking powder", category: "other", quantity: "1 tub", place: "pantry", inDays: 200, addedBy: "Ana", addedDaysAgo: 40, source: "manual" },
];

// Receitas da casa (criadas pela pessoa). Nenhuma receita de IA no começo:
// elas só aparecem quando alguém gera e salva uma.
export const MOCK_RECIPES = [
  {
    id: "r-lentil-soup",
    source: "own",
    title: "Grandma's lentil soup",
    minutes: 40,
    serves: 4,
    ingredients: [
      { name: "Red lentils", qty: "250 g" },
      { name: "Carrots", qty: "2" },
      { name: "Onions", qty: "1" },
      { name: "Garlic", qty: "2 cloves" },
      { name: "Spinach", qty: "1 handful" },
      { name: "Chickpeas", qty: "1 can" },
    ],
    steps: [
      "Soften the chopped onion, carrots and garlic in a little oil.",
      "Add the lentils and 1 litre of water. Simmer for 25 minutes.",
      "Stir in the chickpeas and spinach, season and serve.",
    ],
    savedDaysAgo: 12,
  },
  {
    id: "r-banana-pancakes",
    source: "own",
    title: "Banana pancakes",
    minutes: 20,
    serves: 2,
    ingredients: [
      { name: "Flour", qty: "150 g" },
      { name: "Eggs", qty: "2" },
      { name: "Whole milk", qty: "200 ml" },
      { name: "Baking powder", qty: "1 tsp" },
      { name: "Bananas", qty: "2" },
      { name: "Butter", qty: "1 tbsp" },
    ],
    steps: [
      "Mash the bananas and whisk in the eggs and milk.",
      "Fold in the flour and baking powder.",
      "Cook small pancakes in butter, 2 min per side.",
    ],
    savedDaysAgo: 4,
  },
];

export function seedRecipes(list = MOCK_RECIPES) {
  const today = startOfToday();
  return list.map(({ savedDaysAgo, ...r }) => ({ ...r, savedOn: new Date(today.getTime() - savedDaysAgo * DAY).toISOString() }));
}

// Movimento da semana para o hero da Home ("2 used up"). Os dois estão na lista de compras.
export function seedEvents() {
  const t = (d) => new Date(startOfToday().getTime() - d * DAY).toISOString();
  return [
    { type: "finished", itemId: "x-coffee", name: "Coffee beans", at: t(1) },
    { type: "finished", itemId: "x-tomatoes", name: "Tomatoes", at: t(3) },
  ];
}

// Lista de compras. Nada aqui está na despensa, exceto o iogurte (venceu ontem).
// Bananas vêm da receita Banana pancakes; Tomatoes e Coffee beans acabaram nesta semana.
// Os riscados são o que já está no carrinho. addedDaysAgo conta a partir de hoje.
export const MOCK_LIST = [
  { id: "l-bananas", name: "Bananas", source: "recipe", addedBy: "Ana", addedDaysAgo: 0 },
  { id: "l-yogurt", name: "Greek yogurt", source: null, addedBy: "Lucas", addedDaysAgo: 1 },
  { id: "l-tomatoes", name: "Tomatoes", source: "finished", addedBy: "Lucas", addedDaysAgo: 3 },
  { id: "l-oil", name: "Olive oil", source: null, addedBy: "Ana", addedDaysAgo: 3 },
  { id: "l-oat", name: "Oat milk", source: null, addedBy: "Lucas", addedDaysAgo: 4 },
  { id: "l-coffee", name: "Coffee beans", source: "finished", addedBy: "Ana", addedDaysAgo: 1, checked: true },
  { id: "l-towels", name: "Paper towels", source: null, addedBy: "Lucas", addedDaysAgo: 2, checked: true },
];

export function seedList(list = MOCK_LIST) {
  const today = startOfToday();
  return list.map(({ addedDaysAgo, checked = false, ...l }) => ({ ...l, checked, addedOn: new Date(today.getTime() - addedDaysAgo * DAY) }));
}

export const MOCK_SESSION = {
  user: { name: "Ana", email: "ana@example.com" },
  home: { name: "Ana & Lucas", code: "K7P42Q" },
  members: [
    { name: "Ana", email: "ana@example.com", you: true },
    { name: "Lucas", role: "Member" },
  ],
};

const DAY = 24 * 60 * 60 * 1000;

export function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// Transforma o seed em itens com datas de verdade, a partir de hoje.
export function seedItems(seed = MOCK_SEED, shiftDays = 0) {
  const today = startOfToday();
  return seed.map(({ inDays, addedDaysAgo, ...item }) => ({
    ...item,
    expiresOn: new Date(today.getTime() + (inDays + shiftDays) * DAY),
    addedOn: new Date(today.getTime() - addedDaysAgo * DAY),
  }));
}
