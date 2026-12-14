import { daysUntil, expiryStatus, toneFor } from "./expiry";

export const PLACES = [
  { id: "fridge", label: "Fridge" },
  { id: "pantry", label: "Pantry" },
  { id: "freezer", label: "Freezer" },
];

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const bySoonest = (a, b) => a.expiresOn - b.expiresOn;

// Tudo o que a Home mostra, calculado a partir da lista de itens.
export function buildHome(items, today, { list = [], recipes = [], events = [] } = {}) {
  const sorted = [...items].sort(bySoonest);
  const days = (i) => daysUntil(i.expiresOn, today);

  const urgent = sorted.filter((i) => days(i) >= 0 && days(i) <= 1);
  const week = sorted.filter((i) => days(i) <= 7);

  let hero;
  if (urgent.length > 0) {
    hero = { kind: "urgent", count: urgent.length, items: urgent };
  } else if (week.length > 0) {
    hero = { kind: "week", count: week.length, items: week };
  } else {
    hero = { kind: "fresh", count: 0, items: [] };
  }

  // Faixa da semana: hoje e os 6 dias seguintes, com um ponto por item que vence no dia.
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  const strip = Array.from({ length: 7 }, (_, n) => {
    const date = new Date(start);
    date.setDate(start.getDate() + n);
    const due = sorted
      .filter((i) => daysUntil(i.expiresOn, date) === 0)
      .map((i) => ({ id: i.id, name: i.name, place: PLACES.find((p) => p.id === i.place)?.label ?? "", tone: toneFor(i.expiresOn, today) }));
    const dots = due.map((i) => i.tone);
    return { date, day: date.getDate(), weekday: WEEKDAY_SHORT[date.getDay()], today: n === 0, offset: n, dots, items: due };
  });
  const weekCount = strip.reduce((sum, d) => sum + d.dots.length, 0);

  const places = PLACES.map((p) => {
    const inPlace = items.filter((i) => i.place === p.id);
    const useFirst = inPlace.filter((i) => days(i) >= 0 && days(i) <= 7).length;
    return { ...p, count: inPlace.length, useFirst };
  });

  // "Coming up": o que vence em até 7 dias, vencidos primeiro. Se não houver, "Next up" com os próximos.
  const comingUp = week.length > 0 ? { title: "Coming up", items: week } : { title: "Next up", items: sorted };

  // Resumo da casa (hero "In your kitchen"): o que entrou e o que acabou nos últimos 7 dias.
  const weekAgo = today.getTime() - 7 * 86400000;
  const kitchen = {
    count: items.length,
    addedWeek: items.filter((i) => i.addedOn.getTime() >= weekAgo).length,
    usedUp: events.filter((e) => e.type === "finished" && new Date(e.at).getTime() >= weekAgo).length,
  };

  // "Use soon": vencidos e o que vence em até 7 dias.
  const useSoon = week;
  const recent = [...items].sort((a, b) => b.addedOn - a.addedOn).slice(0, 3);
  const shortcuts = {
    toBuy: list.filter((l) => !l.checked).length,
    mine: recipes.filter((r) => r.source === "own").length,
    fromAi: recipes.filter((r) => r.source === "ai").length,
  };

  return {
    empty: items.length === 0,
    kitchen,
    useSoon,
    recent,
    shortcuts,
    hero,
    strip,
    weekCount,
    places,
    comingUp,
    status: (i) => expiryStatus(i.expiresOn, today),
  };
}
