"use client";

import { useState, ViewTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AddMenu } from "./AddMenu";
import { UseUpSheet } from "@/components/useup/UseUpSheet";
import { Fab } from "./Fab";
import { FloatingNav } from "./FloatingNav";
import { Sidebar } from "./Sidebar";
import { ToastHost } from "./ToastHost";
import { usePantry } from "@/lib/store/PantryStore";

// Moldura das abas principais: barra lateral no desktop, barra flutuante + botão "+" no celular.
// Na aba List, o botão flutuante vira Scan receipt (ação da aba).
export function AppShell({ homeName, active, children }) {
  const [addOpen, setAddOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const onList = pathname.startsWith("/list");
  const { settings } = usePantry();
  const name = settings.homeName || homeName;

  return (
    <div className="lg:flex lg:gap-10 lg:p-5">
      <Sidebar homeName={name} active={active} onAdd={() => setAddOpen(true)} className="sticky top-5 hidden h-[calc(100dvh-40px)] lg:flex" />
      <main className="min-w-0 flex-1 lg:max-w-[1440px]">
        <ViewTransition enter="page" exit="page" update="page" default="none">
          <div>{children}</div>
        </ViewTransition>
      </main>
      <ToastHost />
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 lg:hidden" style={{ viewTransitionName: "bottom-bar" }}>
        <div className="pointer-events-auto mx-auto flex max-w-xl items-center justify-between gap-3 px-5">
          <FloatingNav active={active} />
          {onList ? <Fab type="scan" onClick={() => router.push("/add/receipt")} /> : <Fab onClick={() => setAddOpen(true)} />}
        </div>
      </div>
      <AddMenu open={addOpen} onClose={() => setAddOpen(false)} />
      <UseUpSheet />
    </div>
  );
}
