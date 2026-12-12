// Leitura da nota fiscal.
// Por enquanto devolve a nota de exemplo da demo (os itens da tela Review do Figma).
// A leitura de verdade (Gemini Flash, como o brief define) entra numa rota de servidor,
// com a chave só no servidor, quando a Karol confirmar.

export class ReceiptError extends Error {
  constructor(kind) {
    super(kind);
    this.kind = kind; // "unreadable" | "nofood" | "limit"
  }
}

const SAMPLE_RECEIPT = [
  { name: "Whole milk", quantity: "2 cartons", place: "fridge", inDays: 7 },
  { name: "Baby spinach", quantity: "1 bag", place: "fridge", inDays: 4 },
  { name: "Chicken thighs", quantity: "500 g", place: "fridge", inDays: 3 },
  { name: "Paper towels", quantity: "1 pack", place: "pantry", inDays: 0, food: false },
  { name: "Sourdough bread", quantity: "1 loaf", place: "pantry", inDays: 4 },
  { name: "Cheddar", quantity: "200 g", place: "fridge", inDays: 30 },
  { name: "Frozen peas", quantity: "1 bag", place: "freezer", inDays: 80 },
];

const SAMPLE_PRODUCT = [{ name: "Greek yogurt", quantity: "1 pot", place: "fridge", inDays: 7 }];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// simulate: para conferir os estados de erro (?simulate=unreadable | nofood | limit)
export async function readReceipt(_file, { mode = "receipt", simulate } = {}) {
  await wait(2600);
  if (simulate) throw new ReceiptError(simulate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const source = mode === "product" ? SAMPLE_PRODUCT : SAMPLE_RECEIPT;
  return source.map((r, n) => ({
    key: `r${n}`,
    name: r.name,
    quantity: r.quantity,
    place: r.place,
    expiresOn: new Date(today.getTime() + r.inDays * 86400000),
    estimated: true,
    food: r.food !== false,
  }));
}
