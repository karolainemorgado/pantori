import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { EmptyShapes } from "@/components/ui/EmptyShapes";

export const metadata = { title: "Page not found · Pantori" };

// Página que não existe: mesmo visual das telas vazias, com caminho de volta.
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center px-5 text-center">
      <EmptyShapes className="size-[132px]" />
      <h1 className="mt-7 text-[26px] leading-8 font-semibold tracking-[-0.015em]">This page isn&apos;t here</h1>
      <p className="mt-2 text-[15px] leading-[22px] text-neutral-600">The link may be old or mistyped. Your pantry is safe.</p>
      <Button as={Link} href="/" className="mt-8">
        Go to Home
      </Button>
    </main>
  );
}
