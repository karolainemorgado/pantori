"use client";

import { ViewTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { NAV_ITEMS, isActive } from "./navItems";

// Barra flutuante do celular (Floating nav v4): ultramar, aba ativa em pílula branca.
export function FloatingNav({ active, className }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className={cn(
        "flex w-[274px] items-center justify-between rounded-full bg-brand p-2 shadow-floating",
        className,
      )}
    >
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const on = active ? active === label : isActive(pathname, href);
        // A pílula branca é um elemento próprio: entre abas ela desliza de um ícone ao outro.
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            aria-label={on ? undefined : label}
            className={cn(
              "press relative flex items-center justify-center rounded-full",
              on ? "gap-2 px-3.5 py-3 text-sm leading-none font-semibold text-brand" : "h-12 w-11 text-white",
            )}
          >
            {on && (
              <ViewTransition name="nav-pill" share="morph" default="none">
                <span aria-hidden className="absolute inset-0 rounded-full bg-surface" />
              </ViewTransition>
            )}
            {/* Ícone e nome numa camada acima da pílula, para não sumirem durante o deslize */}
            <ViewTransition name={`nav-item-${label}`} update="morph" default="none">
              <span className="relative flex items-center gap-2">
                <Icon size={on ? 20 : 22} strokeWidth={2} aria-hidden />
                {on && label}
              </span>
            </ViewTransition>
          </Link>
        );
      })}
    </nav>
  );
}
