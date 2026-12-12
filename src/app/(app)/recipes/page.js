import { Suspense } from "react";
import { RecipesScreen } from "@/components/recipes/RecipesScreen";

export const metadata = { title: "Recipes · Pantori" };

export default function Page() {
  return (
    <Suspense>
      <RecipesScreen />
    </Suspense>
  );
}
