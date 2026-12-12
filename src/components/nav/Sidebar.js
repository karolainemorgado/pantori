"use client";

import { ViewTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Settings } from "lucide-react";
import { Symbol } from "@/components/brand/Symbol";
import { cn } from "@/lib/cn";
import { NAV_ITEMS, isActive } from "./navItems";

// Barra lateral do desktop (Sidebar v4): 240 de largura, ultramar, aba ativa branca.
export function Sidebar({ homeName, active, onAdd, className }) {
  const pathname = usePathname();
  const settingsOn = active ? active === "Settings" : isActive(pathname, "/settings");
  return (
    <aside
      className={cn(
        "relative flex w-60 shrink-0 flex-col overflow-hidden rounded-card bg-brand px-4 pt-7 pb-6",
        className,
      )}
    >
      {/* Formas do rodapé */}
      <span aria-hidden className="pointer-events-none absolute -bottom-9 -left-20 size-[260px] rounded-full bg-ultramar-700" />
      <span aria-hidden className="pointer-events-none absolute -bottom-14 left-[120px] size-[200px] rounded-full bg-ultramar-500" />

      <div className="relative flex items-center gap-3 px-2">
        <span className="flex size-12 items-center justify-center rounded-lg bg-surface">
          <Symbol className="h-[34px] w-auto" />
        </span>
        <div className="leading-tight">
          <p className="text-[15px] font-semibold text-white">{homeName}</p>
          <p className="mt-0.5 text-xs text-powder-200">Your home</p>
        </div>
      </div>

      <nav aria-label="Main" className="relative mt-10 flex flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const on = active ? active === label : isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={on ? "page" : undefined}
              className={cn(
                "relative flex h-12 items-center gap-3 rounded-full px-4 text-base transition-colors",
                on ? "font-semibold text-brand" : "font-medium text-white hover:bg-ultramar-700",
              )}
            >
              {on && <SidePill />}
              <ViewTransition name={`side-item-${label}`} update="morph" default="none">
                <span className="relative flex items-center gap-3">
                  <Icon size={20} strokeWidth={2} aria-hidden />
                  {label}
                </span>
              </ViewTransition>
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onAdd}
        className="relative mt-6 flex h-13 items-center justify-center gap-2.5 rounded-full bg-ink text-base font-semibold text-white"
      >
        <Plus size={20} strokeWidth={2} aria-hidden />
        Add items
      </button>

      <Link
          href="/settings"
          aria-current={settingsOn ? "page" : undefined}
          className={cn(
            "relative mt-auto flex h-12 items-center gap-3 rounded-full px-4 text-[15px]",
            settingsOn ? "font-semibold text-brand" : "font-medium text-white",
          )}
        >
          {settingsOn && <SidePill />}
          <ViewTransition name="side-item-Settings" update="morph" default="none">
            <span className="relative flex items-center gap-3">
              <Settings size={20} strokeWidth={2} aria-hidden />
              Settings
            </span>
          </ViewTransition>
        </Link>
    </aside>
  );
}

// Fundo branco da aba ativa: desliza entre as abas ao navegar.
function SidePill() {
  return (
    <ViewTransition name="side-pill" share="morph" default="none">
      <span aria-hidden className="absolute inset-0 rounded-full bg-surface" />
    </ViewTransition>
  );
}
