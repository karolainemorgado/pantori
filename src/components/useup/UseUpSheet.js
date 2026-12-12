"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { parseUsage } from "@/lib/ai/parseUsage";
import { cn } from "@/lib/cn";
import { usePantry } from "@/lib/store/PantryStore";
import { useUpUI, useUseUpUI } from "@/lib/store/useUpUI";
import { useDictation } from "@/lib/useDictation";

const EXAMPLES = ["Ate 2 eggs", "Finished the milk", "Threw out spinach"];

// Folha "What did you use?": escrever ou falar o que saiu da despensa. Nada muda antes de conferir em /use.
export function UseUpSheet() {
  const ui = useUseUpUI();
  return (
    <Sheet open={ui.open} onClose={useUpUI.close} label="What did you use?" className="items-stretch lg:max-w-[520px]">
      {ui.open && <Body key={ui.listen ? "listen" : "type"} startListening={ui.listen} text={ui.text} />}
    </Sheet>
  );
}

function Body({ startListening, text }) {
  const router = useRouter();
  const { items } = usePantry();
  const [noMatch, setNoMatch] = useState(false);
  const [voiceOff, setVoiceOff] = useState(false);
  const [busy, setBusy] = useState(false);
  const field = useRef(null);
  const dictation = useDictation({ onText: useUpUI.setText });
  const listening = dictation.listening;

  useEffect(() => {
    if (!startListening) return;
    const t = setTimeout(() => {
      if (!dictation.start()) setVoiceOff(true);
    }, 250);
    return () => clearTimeout(t);
    // só ao abrir a folha pelo microfone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function mic() {
    if (!dictation.supported) return setVoiceOff(true);
    setNoMatch(false);
    useUpUI.setText("");
    if (!dictation.start()) setVoiceOff(true);
  }

  async function submit(value = text) {
    if (!value.trim() || busy) return;
    setBusy(true);
    const result = await parseUsage(value, items);
    setBusy(false);
    if (!result.changes.length) {
      setNoMatch(true);
      field.current?.focus();
      return;
    }
    useUpUI.setPending({ text: value.trim(), ...result });
    useUpUI.close();
    router.push("/use");
  }

  if (listening) {
    return (
      <div className="flex flex-col">
        <h2 className="text-[22px] font-semibold tracking-[-0.01em]">Listening…</h2>
        <p className={cn("mt-3 min-h-[60px] text-[22px] leading-[30px] font-medium", text ? "text-fg" : "text-neutral-400")}>{text || "Go ahead, say what you used"}</p>
        <div className="relative mx-auto mt-6 flex size-[148px] items-center justify-center" aria-hidden>
          <span className="listen-ring absolute inset-0 rounded-full bg-powder-50" />
          <span className="listen-ring absolute inset-[18px] rounded-full bg-powder-100" style={{ animationDelay: "200ms" }} />
          <span className="relative flex size-20 items-center justify-center rounded-full bg-brand text-white">
            <Mic size={30} strokeWidth={2} />
          </span>
        </div>
        <p className="mt-3 text-center text-[13px] text-neutral-600">Talk the way you&apos;d tell someone at home</p>
        <Button
          className="mt-6"
          onClick={() => {
            dictation.stop();
            submit();
          }}
        >
          Done
        </Button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <h2 className="text-[22px] font-semibold tracking-[-0.01em]">What did you use?</h2>
      <p className="mt-1.5 text-sm leading-5 text-neutral-600">Pantori takes it out of the pantry. You check before anything changes.</p>
      <textarea
        ref={field}
        autoFocus={!startListening}
        value={text}
        onChange={(e) => {
          useUpUI.setText(e.target.value);
          setNoMatch(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder="e.g. ate 2 bananas and finished the milk"
        aria-label="What did you use?"
        rows={3}
        className={cn(
          "mt-5 h-28 w-full resize-none rounded-[18px] border-2 bg-canvas px-[16px] py-3.5 text-[17px] leading-6 font-medium text-fg outline-none placeholder:font-normal placeholder:text-neutral-400 focus-visible:outline-none!",
          noMatch ? "border-red-600" : "border-transparent focus:border-brand",
        )}
      />
      {noMatch && (
        <p className="enter-rise mt-2 flex gap-2 rounded-[14px] bg-red-50 px-3.5 py-3 text-[13px] leading-[18px] font-medium text-red-700" role="alert">
          <TriangleAlert size={18} strokeWidth={2} className="shrink-0" aria-hidden />
          I couldn&apos;t match this to your pantry. Try the item name, like “2 eggs”.
        </p>
      )}
      {voiceOff && !noMatch && (
        <p className="enter-rise mt-2 rounded-[14px] bg-canvas px-3.5 py-3 text-[13px] leading-[18px] text-neutral-700" role="status">
          Voice isn&apos;t available in this browser. You can type, or use the mic on your keyboard.
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => {
              useUpUI.setText(ex);
              setNoMatch(false);
            }}
            className="press h-[34px] rounded-full bg-canvas px-3 text-[13px] font-medium text-fg"
          >
            {ex}
          </button>
        ))}
      </div>
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={mic} aria-label="Say it" className="press flex size-13 shrink-0 items-center justify-center rounded-full bg-powder-100 text-brand">
          <Mic size={22} strokeWidth={2} aria-hidden />
        </button>
        <Button type="submit" disabled={!text.trim() || busy}>
          Continue
        </Button>
      </div>
    </form>
  );
}

// Barra da Home: tocar no texto abre para escrever; no microfone, já começa a ouvir.
export function UseUpBar({ className }) {
  return (
    <div className={cn("relative flex h-16 items-center rounded-row bg-surface pr-2.5 pl-[18px]", className)}>
      <button type="button" onClick={() => useUpUI.open()} className="min-w-0 flex-1 text-left leading-tight after:absolute after:inset-0 after:content-['']">
        <span className="block text-base font-semibold text-fg">Used something?</span>
        <span className="mt-1 block truncate text-[13px] text-neutral-600">Say or type it, like “ate 2 bananas”</span>
      </button>
      <button
        type="button"
        onClick={() => useUpUI.open({ listen: true })}
        aria-label="Say what you used"
        className="press relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-white"
      >
        <Mic size={20} strokeWidth={2} aria-hidden />
      </button>
    </div>
  );
}
