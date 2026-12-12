import { Suspense } from "react";
import { ReceiptFlow } from "@/components/add/ReceiptFlow";

export const metadata = { title: "Photo of product · Pantori" };

export default function Page() {
  return (
    <Suspense>
      <ReceiptFlow mode="product" />
    </Suspense>
  );
}
