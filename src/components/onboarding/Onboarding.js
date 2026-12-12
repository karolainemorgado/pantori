"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChefHat, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ComingUpRow } from "@/components/ui/ItemRow";
import { cn } from "@/lib/cn";
import { markOnboarded } from "@/lib/firstRun";

// Onboarding em 3 passos. Aparece só na primeira abertura (antes do Welcome)
// e pode ser revisto em Settings > How Pantori works.
const STEPS = [
  {
    title: ["Scan your receipt", "once you get home"],
    text: "Pantori reads the food on it and suggests expiry dates. You check everything before it's saved.",
    Art: ScanArt,
  },
  {
    title: ["See what expires", "first"],
    text: "Everything in the fridge, freezer and pantry, sorted by date and shared with the people you live with.",
    Art: ExpiryArt,
  },
  {
    title: ["Cook with what", "you already have"],
    text: "Recipe ideas that use what expires soonest. Missing items go straight to the shopping list.",
    Art: RecipeArt,
  },
];

export function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [replay, setReplay] = useState(false);
  const start = useRef(null);
  const last = step === STEPS.length - 1;

  useEffect(() => {
    setReplay(new URLSearchParams(window.location.search).has("again")); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  function finish() {
    markOnboarded();
    if (replay) router.back();
    else router.replace("/welcome");
  }

  const go = (n) => setStep(Math.max(0, Math.min(STEPS.length - 1, n)));

  // Arrastar para os lados no celular também troca de passo.
  const onPointerDown = (e) => (start.current = e.clientX);
  const onPointerUp = (e) => {
    if (start.current == null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) > 40) go(step + (dx < 0 ? 1 : -1));
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden pt-14 pb-[30px] lg:justify-center lg:py-10">
      <div className="flex h-11 items-center justify-end px-5 lg:h-auto">
        <button
          type="button"
          onClick={finish}
          className={cn("press text-[15px] font-semibold text-brand transition-opacity", last && "pointer-events-none opacity-0")}
          tabIndex={last ? -1 : 0}
        >
          Skip
        </button>
      </div>

      <div
        className="mt-1 touch-pan-y select-none"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (start.current = null)}
      >
        <div className="flex transition-transform duration-[480ms] ease-[var(--ease-out)]" style={{ transform: `translateX(-${step * 100}%)` }}>
          {STEPS.map(({ title, text, Art }, n) => (
            <section key={n} className="w-full shrink-0 px-5" aria-hidden={n !== step} inert={n !== step}>
              <div className="relative h-[360px] overflow-hidden rounded-card bg-powder-50">
                <div className="absolute inset-y-0 left-1/2 w-[350px] -translate-x-1/2">
                  <Art active={n === step} />
                </div>
              </div>
              <h1 className="mt-8 text-[30px] leading-9 font-semibold tracking-[-0.02em]">
                {title[0]}
                <br />
                {title[1]}
              </h1>
              <p className="mt-2.5 max-w-[340px] text-[15px] leading-[22px] text-neutral-700">{text}</p>
            </section>
          ))}
        </div>
      </div>

      <div className="mt-auto px-5 pt-10 lg:mt-12">
        <div className="flex justify-center gap-1.5" role="tablist" aria-label="Steps">
          {STEPS.map((_, n) => (
            <button
              key={n}
              type="button"
              role="tab"
              aria-selected={n === step}
              aria-label={`Step ${n + 1}`}
              onClick={() => go(n)}
              className={cn(
                "h-2 rounded-full transition-[width,background-color] duration-[280ms] ease-[var(--ease-out)]",
                n === step ? "w-6 bg-brand" : "w-2 bg-powder-200",
              )}
            />
          ))}
        </div>
        <Button className="mt-[38px]" onClick={() => (last ? finish() : go(step + 1))}>
          {last ? "Get started" : "Next"}
        </Button>
      </div>
    </main>
  );
}

// Peças que entram quando o passo fica visível.
const enter = (active, i) => ({ className: active ? "enter-rise" : "opacity-0", style: { "--i": i } });

// Passo 1: nota fiscal com a área dos itens marcada e o chip de itens encontrados.
const RECEIPT_ROWS = [56, 75, 94, 74, 93, 72, 91];
function ScanArt({ active }) {
  return (
    <>
      <div className="absolute inset-x-0 top-2.5 h-[290px] overflow-hidden">
        <span className="absolute top-[-60px] left-[220px] size-[200px] rounded-full bg-powder-200" />
        <div className="absolute top-[26px] left-[95px] h-[250px] w-40 rounded-[6px] bg-surface">
          <span className="absolute top-[15px] left-12 h-[5px] w-16 rounded-full bg-neutral-300" />
          <span className="absolute top-7 left-[35px] h-[5px] w-[90px] rounded-full bg-neutral-200" />
          {RECEIPT_ROWS.map((w, n) => (
            <span key={n} className="absolute left-[19px] flex w-[122px] justify-between" style={{ top: 50 + n * 18.5 }}>
              <span className="h-[5px] rounded-full bg-neutral-400" style={{ width: w }} />
              <span className="h-[5px] w-[26px] rounded-full bg-neutral-400" />
            </span>
          ))}
          <span className="absolute top-[193px] left-[19px] h-[5px] w-[122px] rounded-full bg-neutral-200" />
          <span className="absolute top-[208px] left-[19px] h-[5px] w-12 rounded-full bg-neutral-300" />
          <span className="absolute top-[208px] left-[109px] h-[5px] w-8 rounded-full bg-neutral-300" />
          <span className="absolute top-[223px] left-[19px] h-[5px] w-20 rounded-full bg-neutral-200" />
        </div>
        <div {...enter(active, 1)}>
          <span className="absolute top-[61px] left-[87px] h-[145px] w-44 rounded-xl border-2 border-dashed border-brand" />
          <span className="absolute top-[49px] left-[223px] flex h-6 items-center rounded-full bg-brand px-2.5 text-xs font-semibold text-white">Items only</span>
        </div>
      </div>
      <div {...enter(active, 3)}>
        <span className="absolute top-[300px] left-6 flex h-[38px] items-center gap-1.5 rounded-full bg-surface px-3.5 text-sm font-semibold text-fg shadow-[0_8px_24px_rgba(20,33,92,0.12)]">
          <Sparkles size={14} strokeWidth={2} className="text-brand" aria-hidden /> 6 food items found
        </span>
      </div>
    </>
  );
}

// Passo 2: "Use first" com três itens vencendo (mesma linha da Home, um pouco menor).
const EXPIRING = [
  { name: "Milk", category: "dairy", expiry: "Expires today", tone: "red" },
  { name: "Spinach", category: "greens", expiry: "Expires today", tone: "red" },
  { name: "Chicken thighs", category: "meat", expiry: "Tomorrow", tone: "amber" },
];
function ExpiryArt({ active }) {
  return (
    <>
      <span className="absolute top-[-110px] left-[170px] size-[260px] rounded-full bg-powder-100" />
      <span className="absolute top-7 left-5 flex h-[33px] items-center rounded-full bg-brand px-3.5 text-[13px] font-semibold text-white">Use first</span>
      {EXPIRING.map((row, n) => (
        <div key={row.name} className="absolute left-5 h-[60px] w-[310px]" style={{ top: 80 + n * 70 }}>
          <div {...enter(active, n + 1)}>
            <div className="w-[350px] origin-top-left scale-[0.8857]">
              <ComingUpRow {...row} />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

// Passo 3: card de receita e o aviso de itens que foram para a lista.
function RecipeArt({ active }) {
  return (
    <>
      <span className="absolute top-[-110px] left-[170px] size-[260px] rounded-full bg-powder-100" />
      <div className="absolute top-[70px] left-5 w-[310px] rounded-card bg-surface p-[18px]">
        <div className="flex items-start justify-between">
          <span className="relative flex size-12 items-center justify-center overflow-hidden rounded-2xl bg-powder-100 text-fg">
            <span className="absolute top-6 left-6 size-12 rounded-full bg-powder-200" />
            <ChefHat size={22} strokeWidth={2} className="relative" aria-hidden />
          </span>
          <span className="mt-3 inline-flex h-6 items-center gap-1 rounded-full bg-powder-50 px-2 text-xs font-medium text-ultramar-700">
            <Sparkles size={12} strokeWidth={2} aria-hidden /> AI-generated recipe
          </span>
        </div>
        <p className="mt-3.5 text-lg leading-[23px] font-semibold">Creamy chicken and spinach pasta</p>
        <p className="mt-1 text-[13px] text-neutral-600">25 min · 5 of 7 ingredients at home</p>
        <div className="mt-3.5 flex gap-1">
          {Array.from({ length: 7 }, (_, n) => (
            <span key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
              {n < 5 && active && <span className="bar-fill block h-full rounded-full bg-brand" style={{ "--i": n }} />}
            </span>
          ))}
        </div>
        <div className="mt-3.5 flex items-center gap-1.5">
          <span className="text-xs font-medium text-neutral-500">Uses first</span>
          <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">Spinach</span>
          <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">Milk</span>
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">Chicken</span>
        </div>
      </div>
      <div {...enter(active, 4)}>
        <span className="absolute top-[290px] left-5 flex h-[38px] items-center rounded-full bg-surface px-3.5 text-sm font-semibold text-brand">
          + 2 missing added to the list
        </span>
      </div>
    </>
  );
}
