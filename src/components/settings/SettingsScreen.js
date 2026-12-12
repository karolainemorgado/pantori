"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, CircleHelp, Copy, House, LogOut, Pencil, Play, RotateCcw, Users } from "lucide-react";
import { replayFirstRun } from "@/lib/firstRun";
import { IS_DEMO } from "@/lib/mode";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { CopyButton, formatCode, InviteCard } from "@/components/access/Access";
import { MOCK_SESSION } from "@/lib/data/mock";
import { usePantry } from "@/lib/store/PantryStore";
import { cn } from "@/lib/cn";

// Settings: casa (nome editável), membros, código de convite e sair.
export function SettingsScreen() {
  const router = useRouter();
  const { settings, actions, ready } = usePantry();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  if (!ready) return null;
  const homeName = settings.homeName || (IS_DEMO ? "Demo home" : MOCK_SESSION.home.name);
  const members = MOCK_SESSION.members.map((m) => (m.you ? { ...m, name: settings.userName || m.name, email: settings.userEmail || m.email } : m));
  const code = MOCK_SESSION.home.code;

  function openEdit() {
    setDraft(homeName);
    setEditing(true);
  }
  function saveName(e) {
    e.preventDefault();
    if (draft.trim()) actions.setHomeName(draft.trim());
    setEditing(false);
  }

  const homeCard = (
    <div className="relative h-[150px] overflow-hidden rounded-card bg-powder-100 p-5 lg:h-[220px] lg:p-6">
      <span aria-hidden className="absolute -right-10 -bottom-16 size-36 rounded-full bg-powder-200 lg:size-48" />
      <House size={22} strokeWidth={2} className="relative text-fg" aria-hidden />
      <p className="relative mt-5 text-2xl font-semibold tracking-[-0.01em] lg:mt-14 lg:text-[28px]">{homeName}</p>
      <p className="relative text-sm text-neutral-600">{IS_DEMO ? "Sample data" : "Your home"} · {members.length} members</p>
      <button type="button" onClick={openEdit} aria-label="Rename home" className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-surface text-fg">
        <Pencil size={18} strokeWidth={2} aria-hidden />
      </button>
    </div>
  );

  const membersList = (
    <section className="mt-6 lg:mt-0">
      <h2 className="mb-3 text-lg font-semibold">Members</h2>
      <ul className="overflow-hidden rounded-card bg-surface">
        {members.map((m, n) => (
          <li key={m.name} className={cn("flex items-center gap-3 px-4 py-3.5", n > 0 && "border-t border-neutral-100")}>
            <span className={cn("flex size-10 items-center justify-center rounded-full text-sm font-semibold", m.you ? "bg-brand text-white" : "bg-powder-100 text-brand")}>
              {m.name[0]}
            </span>
            <span>
              <span className="block text-base font-semibold">{m.name}</span>
              <span className="block text-[13px] text-neutral-500">{m.you ? `You · ${m.email}` : m.role}</span>
            </span>
          </li>
        ))}
        <li className="flex items-center gap-3 border-t border-neutral-100 px-4 py-3.5 lg:hidden">
          <span className="flex size-10 items-center justify-center rounded-full bg-canvas text-fg">
            <Users size={18} strokeWidth={2} aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block text-base font-semibold">Invite code</span>
            <span className="block text-[13px] text-neutral-500">{formatCode(code)}</span>
          </span>
          <CopyButton text={code} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-powder-50 px-3.5 text-sm font-semibold text-brand">
            <Copy size={15} strokeWidth={2} aria-hidden /> Copy
          </CopyButton>
        </li>
      </ul>
    </section>
  );

  const demo = (
    <section className="mt-6 lg:mt-0">
      <h2 className="mb-3 text-lg font-semibold">Demo</h2>
      <ul className="overflow-hidden rounded-card bg-surface">
        <li>
          <button type="button" onClick={actions.resetDemo} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
            <DemoIcon icon={RotateCcw} />
            <DemoText title="Reset demo" text="Bring back the sample pantry" />
          </button>
        </li>
        <li className="border-t border-neutral-100">
          <button type="button" onClick={replayFirstRun} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
            <DemoIcon icon={Play} />
            <DemoText title="Replay app opening" text="Splash and intro, like the first time" />
          </button>
        </li>
        <li className="border-t border-neutral-100">
          <Link href="/signup" className="flex items-center gap-3 px-4 py-3.5">
            <DemoIcon icon={Users} />
            <DemoText title="Create an account" text="Start your own home" />
          </Link>
        </li>
      </ul>
    </section>
  );

  const account = (
    <section className="mt-6 lg:mt-0">
      <h2 className="mb-3 text-lg font-semibold">Account</h2>
      <Link href="/welcome" className="flex items-center gap-3 rounded-card bg-surface px-4 py-4 text-base font-medium text-red-600">
        <span className="flex size-10 items-center justify-center rounded-full bg-red-50">
          <LogOut size={18} strokeWidth={2} aria-hidden />
        </span>
        Sign out
      </Link>
    </section>
  );

  const help = (
    <section className="mt-6 lg:mt-0">
      <h2 className="mb-3 text-lg font-semibold">Help</h2>
      <Link href="/onboarding?again" className="flex items-center gap-3 rounded-card bg-surface px-4 py-3.5">
        <DemoIcon icon={CircleHelp} />
        <DemoText title="How Pantori works" text="See the quick tour again" />
      </Link>
    </section>
  );

  return (
    <div className="px-5 pt-12 pb-36 lg:px-0 lg:pt-5 lg:pb-10">
      <button type="button" onClick={() => router.back()} aria-label="Back" className="mb-6 flex size-11 items-center justify-center rounded-full bg-surface text-fg lg:hidden">
        <ChevronLeft size={20} strokeWidth={2} aria-hidden />
      </button>
      <h1 className="text-[30px] font-semibold tracking-[-0.02em] lg:text-[40px]">Settings</h1>
      <div className="mt-6 lg:grid lg:max-w-[1100px] lg:grid-cols-2 lg:gap-x-5 lg:gap-y-7">
        {homeCard}
        <div className="hidden lg:block">
          <InviteCard code={code} text="Send it to the people you live with." size="lg" />
        </div>
        {membersList}
        {IS_DEMO ? demo : account}
        {help}
      </div>

      <Sheet open={editing} onClose={() => setEditing(false)} label="Rename home" className="items-stretch">
        <form onSubmit={saveName} className="flex flex-col gap-5">
          <h2 className="text-[22px] font-semibold tracking-[-0.01em]">Rename home</h2>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
            aria-label="Home name"
            className="h-13 rounded-[16px] border-2 border-brand bg-surface px-4 text-base outline-none focus-visible:outline-none!"
          />
          <Button type="submit">Save</Button>
        </form>
      </Sheet>
    </div>
  );
}

function DemoIcon({ icon: Icon }) {
  return (
    <span className="flex size-10 items-center justify-center rounded-full bg-powder-50 text-brand">
      <Icon size={18} strokeWidth={2} aria-hidden />
    </span>
  );
}

function DemoText({ title, text }) {
  return (
    <>
      <span className="flex-1">
        <span className="block text-base font-semibold">{title}</span>
        <span className="block text-[13px] text-neutral-500">{text}</span>
      </span>
      <ChevronRight size={20} className="text-neutral-400" aria-hidden />
    </>
  );
}
