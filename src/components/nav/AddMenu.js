"use client";

import Link from "next/link";
import { Camera, Mic, Plus, ScanLine, Sparkles } from "lucide-react";
import { useUpUI } from "@/lib/store/useUpUI";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { Sheet } from "@/components/ui/Sheet";

// Menu do "+": Scan receipt (o caminho mais rápido), Photo of product e Add manually.
export function AddMenu({ open, onClose }) {
  return (
    <Sheet open={open} onClose={onClose} label="Add to pantry" className="items-stretch lg:max-w-[560px]">
      <h2 className="text-[22px] font-semibold tracking-[-0.01em]">Add to pantry</h2>
      <Link href="/add/receipt" onClick={onClose} className="relative block h-[172px] text-white">
        <NotchedShape variant="hero" initial={{ w: 342, h: 172 }} />
        <div className="relative p-5">
          <span className="inline-flex items-center gap-1 rounded-full bg-ultramar-800/40 px-2.5 py-1 text-xs font-semibold">
            <Sparkles size={12} strokeWidth={2} aria-hidden /> Fastest
          </span>
          <p className="mt-4 text-[22px] font-semibold tracking-[-0.01em]">Scan receipt</p>
          <p className="mt-1 max-w-56 text-sm leading-5 text-white/90">Add the whole shop at once. You check it before saving.</p>
        </div>
        <span className="absolute right-0 bottom-0 flex size-[62px] items-center justify-center rounded-full bg-surface text-brand">
          <ScanLine size={24} strokeWidth={2} aria-hidden />
        </span>
      </Link>
      <div className="grid grid-cols-2 gap-2">
        <MenuTile href="/add/photo" onClose={onClose} icon={Camera} title="Photo of product" text="One item at a time" bg="bg-powder-100" shape="bg-powder-200" />
        <MenuTile href="/add/manual" onClose={onClose} icon={Plus} title="Add manually" text="Type it in" bg="bg-canvas" shape="bg-neutral-100" />
      </div>
      <div className="relative flex h-16 items-center rounded-row bg-canvas pr-2.5 pl-[18px]">
        <button
          type="button"
          onClick={() => {
            onClose();
            setTimeout(() => useUpUI.open(), 260);
          }}
          className="min-w-0 flex-1 text-left leading-tight after:absolute after:inset-0 after:content-['']"
        >
          <span className="block text-base font-semibold">Used something?</span>
          <span className="mt-1 block text-[13px] text-neutral-600">Take it out of the pantry</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onClose();
            setTimeout(() => useUpUI.open({ listen: true }), 260);
          }}
          aria-label="Say what you used"
          className="press relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-white"
        >
          <Mic size={20} strokeWidth={2} aria-hidden />
        </button>
      </div>
    </Sheet>
  );
}

function MenuTile({ href, onClose, icon: Icon, title, text, bg, shape }) {
  return (
    <Link href={href} onClick={onClose} className={`press relative h-[128px] overflow-hidden rounded-xl p-4 ${bg}`}>
      <span aria-hidden className={`absolute -right-6 -bottom-12 size-24 rounded-full ${shape}`} />
      <Icon size={22} strokeWidth={2} className="relative text-ultramar-700" aria-hidden />
      <p className="relative mt-6 text-base font-semibold leading-tight">{title}</p>
      <p className="relative mt-1 text-[13px] text-neutral-600">{text}</p>
    </Link>
  );
}
