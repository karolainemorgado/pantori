"use client";

import { MOCK_SESSION } from "@/lib/data/mock";
import { buildHome } from "@/lib/home";
import { usePantry } from "@/lib/store/PantryStore";
import { HomeScreen } from "./HomeScreen";

export function HomeClient() {
  const { items, today, ready, settings } = usePantry();
  if (!ready) return null;
  return <HomeScreen home={buildHome(items, today)} today={today} userName={settings.userName || MOCK_SESSION.user.name} />;
}
