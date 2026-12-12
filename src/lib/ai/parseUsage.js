// Entende frases como "ate 2 eggs, finished the milk and an avocado" e diz o que muda na despensa.
// Por enquanto são regras simples (número + nome do item, em inglês ou português).
// Quando o Gemini entrar, esta função vira uma chamada à rota do servidor, com o mesmo formato de resposta.

const strip = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const NUMBERS = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10,
};

// Frases antes de palavras soltas, para "threw out" não virar "out".
const THROWN = ["threw out", "threw away", "thrown out", "thrown away", "throw out", "throw away", "tossed", "binned", "went bad", "gone bad", "spoiled", "joguei fora", "jogamos fora", "jogou fora", "estragou", "estragaram", "lixo"];
const FINISHED = ["finished", "used up", "ran out of", "ran out", "the last", "all the", "all of the", "acabou", "acabaram", "acabei", "terminei", "terminou", "todo o", "toda a", "o resto", "a ultima", "o ultimo"];
const USED = ["ate", "eaten", "eat", "used", "use", "cooked", "had", "drank", "took", "comi", "comemos", "usei", "usamos", "bebi", "gastei", "tirei", "retirei", "peguei"];
const FILLER = new Set(["the", "some", "of", "my", "our", "a", "an", "o", "a", "os", "as", "de", "do", "da", "dos", "das", "meu", "minha", "i", "we", "eu", "nos", "just", "today", "hoje", "half", "meia", "metade", "pack", "packs", "can", "cans", "bag", "bags", "carton", "cartons", "pot", "pots", "piece", "pieces", "slice", "slices", "fatia", "fatias", "lata", "latas", "pacote", "pacotes", "with", "com"]);

// Poucas traduções para quem fala em português com itens cadastrados em inglês.
const PT = {
  leite: "milk", ovo: "egg", ovos: "egg", frango: "chicken", espinafre: "spinach", pao: "bread", queijo: "cheddar", arroz: "rice",
  salmao: "salmon", ervilha: "pea", ervilhas: "pea", grao: "chickpea", iogurte: "yogurt", banana: "banana", bananas: "banana",
  tomate: "tomato", tomates: "tomato", maca: "apple", macas: "apple", abacate: "avocado", cenoura: "carrot", manteiga: "butter",
};

const singular = (w) => (w.endsWith("ies") ? `${w.slice(0, -3)}y` : w.endsWith("oes") ? w.slice(0, -2) : w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
const words = (s) => strip(s).split(/[^a-z0-9½]+/).filter(Boolean);

function detect(clause, list) {
  for (const p of list) {
    const re = new RegExp(`(^|\\s)${p}(\\s|$)`);
    if (re.test(clause)) return clause.replace(re, " ");
  }
  return null;
}

function parseClause(raw) {
  let clause = ` ${strip(raw)} `;
  let action = "used";
  let rest = detect(clause, THROWN);
  if (rest != null) action = "thrown";
  else if ((rest = detect(clause, FINISHED)) != null) action = "finished";
  else rest = detect(clause, USED) ?? clause;

  let amount = null;
  const tokens = [];
  for (const w of words(rest)) {
    if (/^\d+$/.test(w) && amount == null) amount = Number(w);
    else if (NUMBERS[w] != null && amount == null && w !== "a" && w !== "o") amount = NUMBERS[w];
    else if (!FILLER.has(w) && !USED.includes(w)) tokens.push(w);
  }
  return { action, amount, tokens, text: tokens.join(" ") };
}

function findItem(tokens, items) {
  const wanted = tokens.map((t) => singular(PT[t] ?? t)).filter((t) => t.length >= 3);
  let best = null;
  for (const item of items) {
    const name = words(item.name).map(singular);
    const score = wanted.filter((w) => name.includes(w)).length;
    if (score > 0 && (!best || score > best.score || (score === best.score && item.expiresOn < best.item.expiresOn))) best = { item, score };
  }
  return best?.item ?? null;
}

// Só conta unidades (6 ovos, 3 latas); peso e volume (500 g) não.
const leadingCount = (q) => {
  const m = /^(\d+)(\s.*)?$/.exec(q ?? "");
  if (!m || /^\s*(g|gr|grams?|kg|kilos?|mg|ml|l|liters?|litres?|lb|lbs|oz|cl|dl)\.?\s*$/i.test(m[2] ?? "")) return null;
  return Number(m[1]);
};

export function splitUsage(text) {
  return strip(text)
    .split(/,|;|\.|\band then\b|\band\b|\bthen\b|\be\b|\bdepois\b/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// Devolve { changes, notFound }. Cada mudança: item, action ("used" | "finished" | "thrown"), amount.
export async function parseUsage(text, items) {
  const changes = [];
  const notFound = [];
  for (const part of splitUsage(text)) {
    const { action, amount, tokens, text: rest } = parseClause(part);
    if (!tokens.length) continue;
    const item = findItem(tokens, items);
    if (!item) {
      notFound.push(rest.charAt(0).toUpperCase() + rest.slice(1));
      continue;
    }
    if (changes.some((c) => c.item.id === item.id)) continue;
    const count = leadingCount(item.quantity);
    let a = action;
    let n = amount;
    if (a === "used" && count != null) {
      n = Math.min(n ?? 1, count);
      if (amount != null && n >= count) a = "finished";
    }
    changes.push({ item, action: a, amount: a === "used" ? n : null });
  }
  return { changes, notFound };
}

export { leadingCount };
