// Dados de exemplo, iguais aos das telas do Figma (Pantry v4), até o banco existir.
// A validade é guardada como "daqui a N dias", para os exemplos sempre fazerem sentido no dia em que o app abre.

export const MOCK_SEED = [
  { id: "greek-yogurt", name: "Greek yogurt", category: "other", quantity: "1 pot", place: "fridge", inDays: -1, addedBy: "Ana", addedDaysAgo: 6, source: "receipt" },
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
];

// Lista de compras do Figma (List v4.1). addedDaysAgo conta a partir de hoje.
export const MOCK_LIST = [
  { id: "l-spinach", name: "Spinach", source: "finished", addedBy: "Ana", addedDaysAgo: 0 },
  { id: "l-coconut", name: "Coconut milk", source: "recipe", addedBy: "Ana", addedDaysAgo: 0 },
  { id: "l-yogurt", name: "Greek yogurt", source: null, addedBy: "Lucas", addedDaysAgo: 1 },
  { id: "l-bananas", name: "Bananas", source: null, addedBy: "Lucas", addedDaysAgo: 1 },
  { id: "l-oil", name: "Olive oil", source: null, addedBy: "Ana", addedDaysAgo: 3 },
  { id: "l-oat", name: "Oat milk", source: null, addedBy: "Lucas", addedDaysAgo: 4 },
  { id: "l-eggs", name: "Eggs", source: null, addedBy: "Ana", addedDaysAgo: 2, checked: true },
  { id: "l-tomatoes", name: "Tomatoes", source: null, addedBy: "Lucas", addedDaysAgo: 2, checked: true },
  { id: "l-basmati", name: "Basmati rice", source: null, addedBy: "Ana", addedDaysAgo: 3, checked: true },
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
