import { Suspense } from "react";
import { RecipeForm } from "@/components/recipes/RecipeForm";

export const metadata = { title: "New recipe · Pantori" };

export default function Page() {
  return (
    <Suspense>
      <RecipeForm />
    </Suspense>
  );
}
