"use client";

import { createContext, useContext, useState, useSyncExternalStore } from "react";
import { seedEvents, seedItems, seedList, seedRecipes, startOfToday } from "@/lib/data/mock";

// Estado do app guardado no navegador (localStorage). É o que o modo demo usa.
// A versão de casa troca isto por um banco (SQLite), sem mudar as telas.

const STORAGE_KEY = "pantori:v4"; // v4: dados de demo revisados (estoque, receitas e lista batendo)
const StoreContext = createContext(null);

// Nome da pessoa com inicial maiúscula em cada palavra ("karol" vira "Karol").
export function properName(name = "") {
  return name.trim().replace(/(^|[\s-])(\p{L})/gu, (_, sep, ch) => sep + ch.toLocaleUpperCase());
}

function revive(raw) {
  const data = JSON.parse(raw);
  const settings = data.settings ?? {};
  return {
    ...data,
    settings: settings.userName ? { ...settings, userName: properName(settings.userName) } : settings,
    items: data.items.map((i) => ({ ...i, expiresOn: new Date(i.expiresOn), addedOn: new Date(i.addedOn) })),
    list: data.list.map((l) => ({ ...l, addedOn: new Date(l.addedOn) })),
    recipes: (data.recipes ?? []).filter((r) => r.source),
    generated: data.generated ?? null,
  };
}

// initial: "seed" (exemplo do Figma), "empty" ou { shiftDays } para empurrar as validades.
function initialData(initial) {
  let items = [];
  let list = [];
  let recipes = [];
  let events = [];
  if (initial === "seed") {
    items = seedItems();
    list = seedList();
    recipes = seedRecipes();
    events = seedEvents();
  } else if (initial?.shiftDays != null) items = seedItems(undefined, initial.shiftDays);
  return {
    items,
    list,
    recipes, // receitas salvas: source "own" (da casa) ou "ai" (gerada e salva)
    generated: null, // última receita gerada pela IA, ainda não salva
    events, // used / finished / thrown, para o resumo do mês
    settings: { alwaysAddFinished: false },
  };
}

// Peso e volume ("500 g", "1 l") não se contam de 1 em 1: usar vira "Some left".
export const isMeasure = (rest) => /^\s*(g|gr|grams?|kg|kilos?|mg|ml|l|liters?|litres?|lb|lbs|oz|cl|dl)\.?\s*$/i.test(rest ?? "");

// Tira 1 de uma quantidade inteira ("6" vira "5", "3 cans" vira "2 cans").
export function decreaseQuantity(quantity) {
  const m = /^(\d+)(\s.*)?$/.exec(quantity ?? "");
  if (m && !isMeasure(m[2]) && Number(m[1]) > 1) return `${Number(m[1]) - 1}${m[2] ?? ""}`;
  return "Some left";
}

// Tira N de uma quantidade inteira; sem número (ou se sobraria zero sem número dito), vira "Some left".
export function reduceQuantity(quantity, n) {
  const m = /^(\d+)(\s.*)?$/.exec(quantity ?? "");
  if (m && !isMeasure(m[2]) && n != null && Number(m[1]) - n >= 1) return `${Number(m[1]) - n}${m[2] ?? ""}`;
  return decreaseQuantity(quantity);
}

const nameOf = (data, id) => data.items.find((i) => i.id === id)?.name ?? "Item";
const event = (type, item) => ({ type, itemId: item.id, name: item.name, at: new Date().toISOString() });

function createStore({ initial, persist, user }) {
  // No servidor não há data nem localStorage: a tela espera o navegador.
  const serverSnapshot = { data: initialData("empty"), ready: false, toast: null };
  let snapshot = null;
  let undoData = null;
  let toastTimer = null;
  const listeners = new Set();

  function load() {
    let data = initialData(initial);
    if (persist) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) data = revive(raw);
      } catch {
        // dado corrompido: começa do exemplo
      }
    }
    return { data, ready: true, toast: null };
  }

  function set(next) {
    snapshot = next;
    if (persist) localStorage.setItem(STORAGE_KEY, JSON.stringify(next.data));
    listeners.forEach((l) => l());
  }

  function change(fn, message) {
    const prev = snapshot.data;
    const data = fn(prev);
    undoData = message ? prev : null;
    set({ ...snapshot, data, toast: message ? { message, id: Date.now() } : snapshot.toast });
    if (message) {
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => set({ ...snapshot, toast: null }), 5000);
    }
  }

  const me = () => snapshot?.data.settings.userName || user;
  const onList = (d, name) => d.list.some((l) => !l.checked && l.name.toLowerCase() === name.toLowerCase());

  const listEntry = (name, source) => ({
    id: `l-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    source, // "finished" | "recipe" | null
    addedBy: me(),
    addedOn: new Date(),
    checked: false,
  });

  const actions = {
    usedSome(id) {
      change(
        (d) => ({
          ...d,
          items: d.items.map((i) => (i.id === id ? { ...i, quantity: decreaseQuantity(i.quantity) } : i)),
          events: [...d.events, event("used", d.items.find((i) => i.id === id))],
        }),
        `Used some ${nameOf(snapshot.data, id).toLowerCase()}`,
      );
    },
    finish(id, { addToList = false } = {}) {
      const name = nameOf(snapshot.data, id);
      change(
        (d) => {
          const item = d.items.find((i) => i.id === id);
          return {
            ...d,
            items: d.items.filter((i) => i.id !== id),
            list: addToList && !onList(d, item.name) ? [listEntry(item.name, "finished"), ...d.list] : d.list,
            events: [...d.events, event("finished", item)],
          };
        },
        addToList ? `${name} added to the list` : `${name} marked as finished`,
      );
    },
    throwAway(id) {
      const name = nameOf(snapshot.data, id);
      change(
        (d) => ({
          ...d,
          items: d.items.filter((i) => i.id !== id),
          events: [...d.events, event("thrown", d.items.find((i) => i.id === id))],
        }),
        `${name} marked as thrown away`,
      );
    },
    // "Used something?": várias mudanças de uma vez, com um Undo só.
    // changes: [{ item, action: "used" | "finished" | "thrown", amount, addToList }]
    applyUsage(changes, message) {
      change((d) => {
        const byId = new Map(changes.map((c) => [c.item.id, c]));
        const gone = new Set(changes.filter((c) => c.action !== "used").map((c) => c.item.id));
        const toList = changes.filter((c) => c.action === "finished" && c.addToList && !onList(d, c.item.name)).map((c) => listEntry(c.item.name, "finished"));
        return {
          ...d,
          items: d.items
            .filter((i) => !gone.has(i.id))
            .map((i) => (byId.has(i.id) ? { ...i, quantity: reduceQuantity(i.quantity, byId.get(i.id).amount) } : i)),
          list: [...toList, ...d.list],
          events: [...d.events, ...changes.map((c) => event(c.action, d.items.find((i) => i.id === c.item.id) ?? c.item))],
        };
      }, message);
    },
    remove(id) {
      const name = nameOf(snapshot.data, id);
      change((d) => ({ ...d, items: d.items.filter((i) => i.id !== id) }), `${name} deleted`);
    },
    // Itens novos (scan ou manual). Cada um ganha id, quem adicionou e quando.
    addItems(newItems, { source = "manual", message } = {}) {
      const stamped = newItems.map((i) => ({
        ...i,
        id: `i-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        addedBy: me(),
        addedOn: new Date(),
        source,
      }));
      // Comprou (nota ou foto)? O que estava na lista com o mesmo nome fica riscado.
      const bought = new Set(source === "manual" ? [] : stamped.map((i) => i.name.toLowerCase()));
      change(
        (d) => ({
          ...d,
          items: [...d.items, ...stamped],
          list: d.list.map((l) => (bought.has(l.name.toLowerCase()) ? { ...l, checked: true } : l)),
        }),
        message,
      );
      return stamped;
    },
    updateItem(id, patch) {
      change((d) => ({ ...d, items: d.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }), `${patch.name ?? nameOf(snapshot.data, id)} updated`);
    },
    // quiet: quando a pessoa digita na própria lista, não precisa de aviso.
    addToList(name, source = null, { quiet = false } = {}) {
      if (onList(snapshot.data, name)) {
        // Só um aviso, sem Undo: nada mudou.
        undoData = null;
        set({ ...snapshot, toast: { message: `${name} is already on the list`, id: Date.now(), noUndo: true } });
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => set({ ...snapshot, toast: null }), 3000);
        return;
      }
      change((d) => ({ ...d, list: [listEntry(name, source), ...d.list] }), quiet ? undefined : `${name} added to the list`);
    },
    toggleListItem(id) {
      change((d) => ({ ...d, list: d.list.map((l) => (l.id === id ? { ...l, checked: !l.checked } : l)) }));
    },
    removeListItem(id) {
      const name = snapshot.data.list.find((l) => l.id === id)?.name ?? "Item";
      change((d) => ({ ...d, list: d.list.filter((l) => l.id !== id) }), `${name} removed from the list`);
    },
    // "Done shopping": tira os riscados da lista (com Undo).
    clearChecked() {
      const n = snapshot.data.list.filter((l) => l.checked).length;
      change((d) => ({ ...d, list: d.list.filter((l) => !l.checked) }), `${n} ${n === 1 ? "item" : "items"} cleared from the list`);
    },
    // Receita gerada pela IA: fica separada até a pessoa salvar.
    setGenerated(recipe) {
      change((d) => ({ ...d, generated: recipe }));
    },
    // Salva (nova ou editada). Devolve o id.
    saveRecipe(recipe) {
      const id = recipe.id ?? `r-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const exists = snapshot.data.recipes.some((r) => r.id === id);
      const saved = { ...recipe, id, savedOn: recipe.savedOn ?? new Date().toISOString() };
      change(
        (d) => ({
          ...d,
          recipes: exists ? d.recipes.map((r) => (r.id === id ? saved : r)) : [saved, ...d.recipes],
          generated: d.generated?.id === id ? null : d.generated,
        }),
        exists ? `${saved.title} updated` : `${saved.title} saved to your recipes`,
      );
      return id;
    },
    deleteRecipe(id) {
      const title = snapshot.data.recipes.find((r) => r.id === id)?.title ?? "Recipe";
      change((d) => ({ ...d, recipes: d.recipes.filter((r) => r.id !== id) }), `${title} deleted`);
    },
    // "Add N missing to list" da receita.
    addManyToList(names, source) {
      const n = names.length;
      change((d) => ({ ...d, list: [...names.filter((name) => !onList(d, name)).map((name) => listEntry(name, source)), ...d.list] }), `${n} ${n === 1 ? "item" : "items"} added to the list`);
    },
    // "I cooked this": conta como "Used some" em cada item da despensa usado.
    cooked(ids, title) {
      change(
        (d) => ({
          ...d,
          items: d.items.map((i) => (ids.includes(i.id) ? { ...i, quantity: decreaseQuantity(i.quantity) } : i)),
          events: [...d.events, ...d.items.filter((i) => ids.includes(i.id)).map((i) => event("used", i))],
        }),
        `Enjoy! ${title} marked as cooked`,
      );
    },
    // Reset do modo demo (com Undo, caso tenha sido sem querer).
    resetDemo() {
      change(() => initialData("seed"), "Demo reset to the sample pantry");
    },
    setHomeName(name) {
      change((d) => ({ ...d, settings: { ...d.settings, homeName: name } }));
    },
    setUserName(name) {
      change((d) => ({ ...d, settings: { ...d.settings, userName: properName(name) } }));
    },
    setUserEmail(email) {
      change((d) => ({ ...d, settings: { ...d.settings, userEmail: email } }));
    },
    setAlwaysAddFinished(value) {
      change((d) => ({ ...d, settings: { ...d.settings, alwaysAddFinished: value } }));
    },
    undo() {
      if (undoData) set({ ...snapshot, data: undoData, toast: null });
      undoData = null;
    },
    dismissToast() {
      set({ ...snapshot, toast: null });
    },
  };

  return {
    actions,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot() {
      if (!snapshot) snapshot = load();
      return snapshot;
    },
    getServerSnapshot() {
      return serverSnapshot;
    },
  };
}

export function PantryStoreProvider({ children, initial = "seed", persist = true, user = "Ana" }) {
  const [store] = useState(() => createStore({ initial, persist, user }));
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function usePantry() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("usePantry precisa estar dentro de PantryStoreProvider");
  const snap = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return {
    ...snap.data,
    ready: snap.ready,
    toast: snap.toast,
    today: snap.ready ? startOfToday() : null,
    actions: store.actions,
    undo: store.actions.undo,
  };
}
