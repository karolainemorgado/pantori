"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Camera, Check, ReceiptText, ChefHat, ChevronRight, Image as ImageIcon, Package, Plus, Refrigerator, Snowflake, Sparkles, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyShapes } from "@/components/ui/EmptyShapes";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { FlowHeader, FlowPage, Screen } from "@/components/add/FlowHeader";
import { animate } from "@/lib/motion";
import { ReviewList } from "@/components/add/ReviewList";
import { readReceipt, ReceiptError } from "@/lib/ai/readReceipt";
import { guessCategory } from "@/lib/food";
import { daysUntil } from "@/lib/expiry";
import { usePantry } from "@/lib/store/PantryStore";
import { cn } from "@/lib/cn";
import { CountUp } from "@/components/ui/CountUp";
import { IS_DEMO } from "@/lib/mode";
import { saveArrivals } from "@/components/home/Arrivals";

const COPY = {
  receipt: {
    title: "Scan receipt",
    tipTitle: ["Frame only the", "list of items"],
    tips: [
      ["ok", "Flat surface and good light"],
      ["no", "Leave out the tax number and card details"],
      ["ok", "You check every item before it's saved"],
    ],
    reading: "Reading your receipt…",
    another: "Scan another receipt",
  },
  product: {
    title: "Photo of product",
    tipTitle: ["Show the label", "and the date"],
    tips: [
      ["ok", "One product per photo"],
      ["ok", "Good light, label facing the camera"],
      ["ok", "You check it before it's saved"],
    ],
    reading: "Reading your photo…",
    another: "Add another product",
  },
};

const ERRORS = {
  unreadable: {
    title: ["We couldn't read", "this photo"],
    text: "It looks blurry or too dark. Try again on a flat surface with good light.",
    retry: true,
  },
  nofood: {
    title: ["No food found", "on this receipt"],
    text: "We only add food and drinks. If this was a food shop, try a sharper photo or add the items yourself.",
    retry: true,
  },
  limit: {
    title: ["Receipt reading is", "resting for today"],
    text: "The free daily limit was reached. It's back tomorrow. You can still add items by hand.",
    retry: false,
  },
};

// Fluxo de adicionar por foto: dica → câmera/galeria → lendo → revisão → pronto (ou erro).
export function ReceiptFlow({ mode = "receipt" }) {
  const copy = COPY[mode];
  const router = useRouter();
  const params = useSearchParams();
  const simulate = params.get("simulate") || undefined;
  const { items: pantryItems, today, actions, ready } = usePantry();
  const [step, setStep] = useState("tip");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [added, setAdded] = useState([]);
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const runRef = useRef(0);

  useEffect(() => () => photo && URL.revokeObjectURL(photo), [photo]);

  async function start(file) {
    if (!file) return;
    startTransition(() => {
      setPhoto(file === "sample" ? null : URL.createObjectURL(file));
      setStep("reading");
    });
    const run = ++runRef.current;
    try {
      const found = await readReceipt(file, { mode, simulate });
      if (run !== runRef.current) return;
      if (!found.some((r) => r.food)) throw new ReceiptError("nofood");
      startTransition(() => {
        setRows(found);
        setStep("review");
      });
    } catch (e) {
      if (run !== runRef.current) return;
      startTransition(() => {
        setError(e instanceof ReceiptError ? e.kind : "unreadable");
        setStep("error");
      });
    }
  }

  function cancel() {
    runRef.current++;
    startTransition(() => setStep("tip"));
  }

  function save() {
    const items = rows
      .filter((r) => r.food && r.name.trim())
      .map((r) => ({
        name: r.name.trim(),
        category: guessCategory(r.name),
        quantity: r.quantity.trim() || null,
        place: r.place,
        expiresOn: r.expiresOn,
        estimated: r.estimated,
      }));
    const n = items.length;
    saveArrivals(items, pantryItems.length);
    const stamped = actions.addItems(items, { source: mode, message: `${n} ${n === 1 ? "item" : "items"} added to the pantry` });
    actions.dismissToast();
    startTransition(() => {
      setAdded(stamped);
      setStep("done");
    });
  }

  function addMissing() {
    const key = `m${Date.now()}`;
    animate(() => setRows((rs) => [...rs, { key, name: "", quantity: "", place: "fridge", expiresOn: new Date(today.getTime() + 7 * 86400000), estimated: true, food: true }]));
  }

  const pickers = (
    <>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => start(e.target.files?.[0])} />
      <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={(e) => start(e.target.files?.[0])} />
    </>
  );
  const close = () => router.push("/");

  if (step === "reading") {
    return (
      <FlowPage>
        <FlowHeader title={copy.title} onBack={cancel} />
        <Reading copy={copy} />
        <button type="button" onClick={cancel} className="mx-auto mt-auto h-12 px-6 text-base font-semibold text-brand">
          Cancel
        </button>
      </FlowPage>
    );
  }

  if (step === "review" && ready) {
    const food = rows.filter((r) => r.food && r.name.trim()).length;
    return (
      <Screen>
        <div className={cn("mx-auto flex min-h-dvh max-w-xl flex-col px-5 lg:grid lg:max-w-[1120px] lg:grid-cols-[1fr_520px] lg:gap-10", "pt-12 lg:pt-16")}>
          {photo && (
            <aside className="hidden lg:block">
              <div className="sticky top-16 overflow-hidden rounded-card bg-powder-50 p-6">
                <p className="mb-4 text-sm font-medium text-neutral-600">Your photo</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo} alt="The photo you sent" className="mx-auto max-h-[70dvh] rounded-xl object-contain" />
              </div>
            </aside>
          )}
          <div className={cn("flex flex-col", !photo && "lg:col-span-2 lg:mx-auto lg:w-[520px]")}>
            <FlowHeader title="Review items" back onBack={cancel} />
            <h2 className="mt-7 text-[30px] font-semibold leading-9 tracking-[-0.01em]">
              {food} food {food === 1 ? "item" : "items"} found
            </h2>
            <p className="mt-2 text-[15px] leading-[22px] text-neutral-600">Check names, amounts and dates. Nothing is saved yet.</p>
            <p className="mt-4 flex items-center gap-1.5 text-[13px] font-medium text-brand">
              <Sparkles size={14} strokeWidth={2} aria-hidden /> Dates are AI estimates · tap any field to change it
            </p>
            <div className="mt-4">
              <ReviewList
                rows={rows}
                today={today}
                onChange={(key, patch) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)))}
                onRemove={(key) => animate(() => setRows((rs) => rs.filter((r) => r.key !== key)))}
              />
            </div>
            <div className="sticky bottom-0 mt-auto bg-gradient-to-t from-canvas from-80% pt-3 pb-8">
              <button type="button" onClick={addMissing} className="mx-auto mb-2 flex h-10 items-center gap-1 px-4 text-sm font-semibold text-brand">
                <Plus size={16} strokeWidth={2} aria-hidden /> Add a missing item
              </button>
              <Button icon={Check} onClick={save} disabled={food === 0}>
                Add {food} {food === 1 ? "item" : "items"}
              </Button>
            </div>
          </div>
        </div>
      </Screen>
    );
  }

  if (step === "done" && ready) {
    return (
      <FlowPage>
        <FlowHeader title={copy.title} onBack={close} />
        <Done items={added} today={today} />
        <div className="mt-auto flex flex-col gap-2.5 pt-8">
          <Button as={Link} href="/">
            Done
          </Button>
          <Button variant="secondary" onClick={() => startTransition(() => setStep("tip"))}>
            {copy.another}
          </Button>
        </div>
        {pickers}
      </FlowPage>
    );
  }

  if (step === "error") {
    const e = ERRORS[error] ?? ERRORS.unreadable;
    return (
      <FlowPage>
        <FlowHeader title={copy.title} onBack={close} />
        <div className="relative mt-7 h-[214px] overflow-hidden rounded-card bg-powder-50">
          <span aria-hidden className="absolute -top-16 -right-16 size-52 rounded-full bg-powder-100" />
          <ReceiptDrawing blurred={error === "unreadable"} />
          <span className="absolute right-[78px] bottom-7 flex size-11 items-center justify-center rounded-full bg-surface text-amber-700">
            <TriangleAlert size={20} strokeWidth={2} aria-hidden />
          </span>
        </div>
        <h2 className="mt-7 text-[30px] font-semibold leading-9 tracking-[-0.01em]">
          {e.title[0]}
          <br />
          {e.title[1]}
        </h2>
        <p className="mt-2 text-[15px] leading-[22px] text-neutral-600">{e.text}</p>
        <div className="mt-auto flex flex-col gap-2.5 pt-8">
          {e.retry && (
            <Button icon={Camera} onClick={() => cameraRef.current?.click()}>
              Try again
            </Button>
          )}
          <Button as={Link} href="/add/manual" variant={e.retry ? "secondary" : "primary"} icon={Plus}>
            Add manually
          </Button>
        </div>
        {pickers}
      </FlowPage>
    );
  }

  // Dica antes da câmera
  return (
    <FlowPage>
      <FlowHeader title={copy.title} onBack={close} />
      <div className="relative mt-7 h-[290px] overflow-hidden rounded-card bg-powder-50">
        <span aria-hidden className="absolute -top-16 -right-16 size-52 rounded-full bg-powder-100" />
        <ReceiptDrawing frame={mode === "receipt"} />
        {IS_DEMO && (
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-fg">
            <ReceiptText size={14} strokeWidth={2} className="text-brand" aria-hidden /> {mode === "receipt" ? "Sample receipt ready" : "Sample photo ready"}
          </span>
        )}
      </div>
      <h2 className="mt-7 text-[30px] font-semibold leading-9 tracking-[-0.01em]">
        {copy.tipTitle[0]}
        <br />
        {copy.tipTitle[1]}
      </h2>
      <ul className="mt-4 flex flex-col gap-3">
        {copy.tips.map(([kind, text]) => (
          <li key={text} className="flex items-center gap-3 text-[15px] text-fg">
            <span className={cn("flex size-7 items-center justify-center rounded-full", kind === "ok" ? "bg-powder-100 text-brand" : "text-red-600")}>
              {kind === "ok" ? <Check size={16} strokeWidth={2.25} aria-hidden /> : <X size={16} strokeWidth={2.25} aria-hidden />}
            </span>
            {text}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-2.5 pt-8">
        {IS_DEMO ? (
          <>
            <Button icon={ReceiptText} onClick={() => start("sample")}>
              {mode === "receipt" ? "Use the sample receipt" : "Use the sample photo"}
            </Button>
            <Button variant="secondary" icon={Camera} onClick={() => cameraRef.current?.click()}>
              Open camera
            </Button>
          </>
        ) : (
          <>
            <Button icon={Camera} onClick={() => cameraRef.current?.click()}>
              Open camera
            </Button>
            <Button variant="secondary" icon={ImageIcon} onClick={() => galleryRef.current?.click()}>
              Upload a photo
            </Button>
          </>
        )}
      </div>
      {pickers}
    </FlowPage>
  );
}

// Desenho da nota (dica e erro). "frame" mostra a moldura "Items only".
export function ReceiptDrawing({ frame = false, blurred = false }) {
  const lines = [70, 92, 64, 96, 80, 88, 60];
  return (
    <div className={cn("absolute top-6 left-1/2 w-[164px] -translate-x-1/2 rounded-md bg-surface px-4 pt-4 pb-6 shadow-sm", blurred && "rotate-[-8deg] blur-[2px]")}>
      <div className="mx-auto h-1.5 w-16 rounded-full bg-neutral-200" />
      <div className="mx-auto mt-2 h-1.5 w-24 rounded-full bg-neutral-200" />
      <div className={cn("relative mt-5 flex flex-col gap-2.5 py-2", frame && "-mx-2 rounded-lg border-2 border-dashed border-brand px-2")}>
        {frame && (
          <span className="absolute -top-3 -right-10 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-white">Items only</span>
        )}
        {lines.map((w, n) => (
          <div key={n} className="flex justify-between gap-3">
            <div className="h-1.5 rounded-full bg-neutral-500" style={{ width: `${w * 0.7}%` }} />
            <div className="h-1.5 w-5 rounded-full bg-neutral-400" />
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-between">
        <div className="h-1.5 w-20 rounded-full bg-neutral-200" />
        <div className="h-1.5 w-6 rounded-full bg-neutral-200" />
      </div>
      <div className="mt-2 h-1.5 w-14 rounded-full bg-neutral-200" />
    </div>
  );
}

// Tela "lendo": os passos avançam sozinhos enquanto espera a resposta.
function Reading({ copy }) {
  const [phase, setPhase] = useState(1);
  useEffect(() => {
    const t = setTimeout(() => setPhase(2), 1300);
    return () => clearTimeout(t);
  }, []);
  const steps = ["Photo received", "Finding food items", "Suggesting expiry dates"];
  return (
    <div className="flex flex-col items-center">
      <EmptyShapes className="mt-14 size-[160px] animate-pulse" />
      <h2 className="mt-9 text-[26px] font-semibold tracking-[-0.01em]">{copy.reading}</h2>
      <p className="mt-1 text-[15px] text-neutral-600">This takes a few seconds.</p>
      <ol className="mt-8 w-full rounded-card bg-surface p-5">
        {steps.map((s, n) => {
          const state = n < phase ? "done" : n === phase ? "doing" : "todo";
          return (
            <li key={s} className={cn("flex items-center gap-3 py-2.5 text-base", state === "todo" ? "text-neutral-500" : "text-fg")}>
              {state === "done" && (
                <span className="flex size-6 items-center justify-center rounded-full bg-brand text-white">
                  <Check size={14} strokeWidth={2.5} aria-hidden />
                </span>
              )}
              {state === "doing" && <span className="size-6 animate-spin rounded-full border-2 border-powder-200 border-t-brand" aria-hidden />}
              {state === "todo" && <span className="size-6 rounded-full border-2 border-neutral-200" aria-hidden />}
              {s}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 flex w-full items-start gap-2 rounded-xl bg-powder-50 px-3 py-2.5 text-[13px] text-brand">
        <Sparkles size={14} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden /> Expiry dates will be estimates. You can change them.
      </p>
    </div>
  );
}

const PLACES = [
  { key: "fridge", label: "Fridge", icon: Refrigerator, bg: "bg-powder-100", shape: "bg-powder-200" },
  { key: "pantry", label: "Pantry", icon: Package, bg: "bg-surface", shape: "bg-neutral-100" },
  { key: "freezer", label: "Freezer", icon: Snowflake, bg: "bg-surface", shape: "bg-powder-50" },
];

// Tela "pronto": quantos entraram, onde ficaram e quantos vencem na semana.
function Done({ items, today }) {
  const n = items.length;
  const thisWeek = items.filter((i) => daysUntil(i.expiresOn, today) <= 7);
  return (
    <>
      <div className="relative mt-7 h-[236px] text-white">
        <NotchedShape variant="hero" initial={{ w: 350, h: 236 }} />
        <div className="relative p-[22px]">
          <p className="text-sm font-medium text-powder-200">All set</p>
          <div className="mt-0.5 -ml-0.5 flex items-center gap-4">
            <span className="text-[88px] leading-[96px] font-semibold tracking-[-0.04em]">
              <CountUp value={n} />
            </span>
            <p className="text-[17px] leading-[23px] font-medium">
              {n === 1 ? "item added" : "items added"}
              <br />
              to the pantry
            </p>
          </div>
          <p className="mt-6 pr-16 text-[13px] text-white/90">Everyone at home can see them now.</p>
        </div>
        <span className="absolute right-0 bottom-0 flex size-[62px] items-center justify-center rounded-full bg-surface text-brand">
          <Check size={24} strokeWidth={2} aria-hidden />
        </span>
      </div>
      <ul className="mt-2 grid grid-cols-3 gap-2">
        {PLACES.map((p) => (
          <li key={p.key} className={cn("enter-rise relative h-[112px] overflow-hidden rounded-xl p-3.5", p.bg)} style={{ "--i": PLACES.indexOf(p) + 2 }}>
            <span aria-hidden className={cn("absolute -right-6 -bottom-10 size-20 rounded-full", p.shape)} />
            <p.icon size={20} strokeWidth={2} className="relative text-ultramar-700" aria-hidden />
            <p className="relative mt-3 text-[26px] leading-8 font-semibold">
              <CountUp value={items.filter((i) => i.place === p.key).length} />
            </p>
            <p className="relative text-[13px] text-neutral-600">{p.label}</p>
          </li>
        ))}
      </ul>
      {thisWeek.length > 0 && (
        <Link href={`/recipes?use=${thisWeek.map((i) => i.id).join(",")}`} className="enter-rise press mt-2 flex items-center gap-3 rounded-xl bg-surface p-4" style={{ "--i": 6 }}>
          <span className="flex size-11 items-center justify-center rounded-[14px] bg-amber-50 text-amber-700">
            <ChefHat size={22} strokeWidth={2} aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block text-base font-semibold">
              {thisWeek.length} of them {thisWeek.length === 1 ? "expires" : "expire"} this week
            </span>
            <span className="block text-sm font-medium text-brand">Cook with these</span>
          </span>
          <ChevronRight size={20} className="text-neutral-500" aria-hidden />
        </Link>
      )}
    </>
  );
}
