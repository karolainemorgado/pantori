"use client";

import { useSyncExternalStore } from "react";

// Estado da folha "Used something?" (aberta, texto, começar ouvindo) e do resultado que vai para /use.
let state = { open: false, text: "", listen: false, pending: null };
const listeners = new Set();
const set = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

export const useUpUI = {
  open: ({ text = state.text, listen = false } = {}) => set({ open: true, text, listen }),
  close: () => set({ open: false, listen: false }),
  setText: (text) => set({ text }),
  setPending: (pending) => set({ pending }),
  reset: () => set({ text: "", pending: null }),
};

export function useUseUpUI() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
    () => state,
  );
}
