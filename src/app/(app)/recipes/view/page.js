import { Suspense } from "react";
import { RecipeDetail } from "@/components/recipes/RecipeDetail";

export const metadata = { title: "Recipe · Pantori" };

export default function Page() {
  return (
    <Suspense>
      <RecipeDetail />
    </Suspense>
  );
}
