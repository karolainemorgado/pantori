"use client";

import { MOCK_SESSION } from "@/lib/data/mock";
import { buildHome } from "@/lib/home";
import { usePantry } from "@/lib/store/PantryStore";
import { useState } from "react";
import { HomeScreen } from "./HomeScreen";
import { Arrivals, takeArrivals } from "./Arrivals";

export function HomeClient() {
  const { items, list, recipes, events, today, ready, settings } = usePantry();
  // Itens que acabaram de chegar do scan: caem nos locais uma vez.
  const [arrivals] = useState(takeArrivals);
  if (!ready) return null;
  const home = buildHome(items, today, { list, recipes, events });
  return (
    <>
      <HomeScreen
        home={home}
        today={today}
        userName={settings.userName || MOCK_SESSION.user.name}
        arrivals={home.empty ? null : arrivals}
        list={list}
        recipes={recipes}
        items={items}
      />
      {arrivals && !home.empty && <Arrivals items={arrivals.items} />}
    </>
  );
}
