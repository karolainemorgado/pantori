import Link from "next/link";
import { Plus, Settings, Users } from "lucide-react";
import { CircleButton } from "@/components/ui/CircleButton";
import { SearchField } from "@/components/ui/SearchField";
import { cn } from "@/lib/cn";
import { AtHome } from "./AtHome";
import { ComingUp } from "./ComingUp";
import { EmptyHero, HomeHero } from "./HomeHero";
import { WeekCard } from "./WeekCard";
import { UseUpBar } from "@/components/useup/UseUpSheet";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const longDate = (d) => `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;

function SectionTitle({ children, lg }) {
  return (
    <h2 className={cn("font-semibold tracking-[-0.01em]", lg ? "text-[22px]" : "text-xl")}>{children}</h2>
  );
}

// Home v4.3. Celular abaixo de 1024 px, desktop a partir daí.
export function HomeScreen({ home, today, userName }) {
  return (
    <>
      <MobileHome home={home} today={today} userName={userName} />
      <DesktopHome home={home} today={today} userName={userName} />
    </>
  );
}

function MobileHome({ home, today, userName }) {
  return (
    <div className="mx-auto max-w-xl px-5 pt-12 pb-32 lg:hidden">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500">{longDate(today)}</p>
          <h1 className="mt-0.5 text-[30px] leading-tight font-semibold tracking-[-0.02em]">Hi, {userName}</h1>
        </div>
        <CircleButton href="/settings" icon={Settings} size={44} label="Settings" className="mt-0.5" />
      </header>

      {home.empty ? (
        <>
          <EmptyHero className="mt-5" />
          <div className="mt-7">
            <SectionTitle>Or start another way</SectionTitle>
            <StartTiles className="mt-3" />
          </div>
        </>
      ) : (
        <>
          <HomeHero hero={home.hero} className="mt-5" />
          <UseUpBar className="mt-[17px]" />
          <WeekCard strip={home.strip} count={home.weekCount} className="mt-3.5" />
          <div className="mt-7">
            <SectionTitle>At home</SectionTitle>
            <AtHome places={home.places} className="mt-3" />
          </div>
          <div className="mt-[30px]">
            <SectionTitle>{home.comingUp.title}</SectionTitle>
            <ComingUp items={home.comingUp.items} today={today} limit={3} className="mt-3" />
          </div>
        </>
      )}
    </div>
  );
}

function DesktopHome({ home, today, userName }) {
  return (
    <div className="hidden px-0 pt-5 pb-10 lg:block">
      <header className="grid grid-cols-2 items-end gap-5">
        <div>
          <p className="text-[15px] font-medium text-neutral-500">{longDate(today)}</p>
          <h1 className="mt-1 text-[40px] leading-tight font-semibold tracking-[-0.02em]">Hi, {userName}</h1>
        </div>
        <form action="/pantry" className="pb-1">
          <SearchField name="q" />
        </form>
      </header>

      {home.empty ? (
        <div className="mt-9 grid grid-cols-2 gap-5">
          <EmptyHero size="lg" />
          <div>
            <SectionTitle lg>Or start another way</SectionTitle>
            <StartTiles lg className="mt-4" />
          </div>
        </div>
      ) : (
        <>
          <div className="mt-9 grid grid-cols-2 gap-5">
            <HomeHero hero={home.hero} size="lg" />
            <WeekCard strip={home.strip} count={home.weekCount} size="lg" />
          </div>
          <UseUpBar className="mt-5" />
          <div className="mt-8 grid grid-cols-2 gap-5">
            <div>
              <SectionTitle lg>{home.comingUp.title}</SectionTitle>
              <ComingUp items={home.comingUp.items} today={today} layout="desktop" limit={6} className="mt-4" />
            </div>
            <div>
              <SectionTitle lg>At home</SectionTitle>
              <AtHome places={home.places} size="lg" className="mt-4" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Estado vazio: outras formas de começar.
function StartTiles({ lg, className }) {
  const tiles = [
    { href: "/add/manual", icon: Plus, title: "Add manually", text: "One item at a time", bg: "bg-surface", shape: "bg-surface-muted" },
    { href: "/settings#invite", icon: Users, title: "Invite your home", text: "Share one pantry", bg: "bg-powder-100", shape: "bg-powder-200" },
  ];
  return (
    <div className={cn("grid grid-cols-2", lg ? "gap-5" : "gap-2.5", className)}>
      {tiles.map(({ href, icon: Icon, title, text, bg, shape }) => (
        <Link
          key={title}
          href={href}
          className={cn("relative overflow-hidden", bg, lg ? "h-[210px] rounded-card p-6" : "h-[150px] rounded-block p-[18px]")}
        >
          <span aria-hidden className={cn("absolute rounded-full", shape, lg ? "-right-6 -bottom-24 size-48" : "-right-4 -bottom-16 size-32")} />
          <Icon size={lg ? 26 : 22} strokeWidth={2} className="relative text-ultramar-700" aria-hidden />
          <p className={cn("relative font-semibold leading-tight", lg ? "mt-14 text-xl" : "mt-5 text-base whitespace-nowrap")}>{title}</p>
          <p className={cn("relative mt-1 text-neutral-600", lg ? "text-sm" : "text-[13px]")}>{text}</p>
        </Link>
      ))}
    </div>
  );
}
