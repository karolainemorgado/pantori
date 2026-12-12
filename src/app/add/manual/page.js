import { Suspense } from "react";
import { AddManualForm } from "@/components/add/AddManualForm";

export const metadata = { title: "Add item · Pantori" };

export default function Page() {
  return (
    <Suspense>
      <AddManualForm />
    </Suspense>
  );
}
