"use client";

import { HomeClient } from "@/components/home/HomeClient";
import { AppShell } from "@/components/nav/AppShell";
import { MOCK_SESSION } from "@/lib/data/mock";
import { PantryStoreProvider } from "@/lib/store/PantryStore";

// Conferência do estado "fresh" da Home (não salva nada no navegador).
export default function Page() {
  return (
    <PantryStoreProvider initial={{ shiftDays: 9 }} persist={false}>
      <AppShell homeName={MOCK_SESSION.home.name} active="Home">
        <HomeClient />
      </AppShell>
    </PantryStoreProvider>
  );
}
