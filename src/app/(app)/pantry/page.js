import { Suspense } from "react";
import { PantryScreen } from "@/components/pantry/PantryScreen";

export const metadata = { title: "Pantry · Pantori" };

export default function PantryPage() {
  return (
    <Suspense>
      <PantryScreen />
    </Suspense>
  );
}
