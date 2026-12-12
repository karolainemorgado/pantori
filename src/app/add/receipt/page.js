import { Suspense } from "react";
import { ReceiptFlow } from "@/components/add/ReceiptFlow";

export const metadata = { title: "Scan receipt · Pantori" };

export default function Page() {
  return (
    <Suspense>
      <ReceiptFlow mode="receipt" />
    </Suspense>
  );
}
