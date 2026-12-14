import Link from "next/link";
import { Plus, Settings, Users } from "lucide-react";
import { CircleButton } from "@/components/ui/CircleButton";
import { SearchField } from "@/components/ui/SearchField";
import { cn } from "@/lib/cn";
import { AtHome } from "./AtHome";
import { EmptyHero, KitchenHero } from "./HomeHero";
import { RecentlyAdded, UseSoon } from "./UseSoon";
import { UseUpBar } from "@/components/useup/UseUpSheet";
import { CookTonight, ShoppingRow } from "./HomeBlocks";
import { useWhiteTone } from "@/lib/useTone";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const longDate = (d) => `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;

function SectionTitle({ children, lg, href }) {
  const title = <h2 className={cn("font-semibold tracking-[-0.01em]", lg ? "text-[22px]" : "text-xl")}>{children}</h2>;
  if (!href) return title;
  return (
    <div className="flex items-center justify-between">
      {title}
      <Link href={href} className="text-sm font-semibold text-brand">
        See all
      </Link>
    </div>
  );
}

// Home Warm. Celular abaixo de 1024 px, desktop a partir daí.
export function HomeScreen(props) {
  useWhiteTone();
  return (
    <>
      <MobileHome {...props} />
      <DesktopHome {...props} />
    </>
  );
}

function MobileHome({ home, today, userName, arrivals, list, recipes, items }) {
  return (
    <div className="mx-auto max-w-xl px-5 pt-12 pb-32 lg:hidden">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500">{longDate(today)}</p>
          <h1 className="mt-0.5 text-[30px] leading-tight font-semibold tracking-[-0.02em]">Hi, {userName}</h1>
          <p className="mt-0.5 text-[15px] text-neutral-600">Your kitchen, all in one place.</p>
        </div>
        <CircleButton href="/settings" icon={Settings} size={44} label="Settings" className="relative z-10 mt-0.5" />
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
          <KitchenHero kitchen={home.kitchen} arrivals={arrivals} className="mt-[60px]" />
          <UseUpBar className="mt-3" />
          <div className="mt-8">
            <SectionTitle href="/pantry">At home</SectionTitle>
            <AtHome places={home.places} arrivals={arrivals} className="mt-3" />
            <ShoppingRow list={list} className="mt-2" />
          </div>
          <UseSoon items={home.useSoon} today={today} className="mt-8" />
          {recipes.length > 0 && <CookTonight recipes={recipes} items={items} today={today} className="mt-8" />}
        </>
      )}
    </div>
  );
}

function DesktopHome({ home, today, userName, arrivals, list, recipes, items }) {
  return (
    <div className="hidden px-0 pt-5 pb-10 lg:block">
      <header className="grid grid-cols-2 items-end gap-5">
        <div>
          <p className="text-[15px] font-medium text-neutral-500">{longDate(today)}</p>
          <h1 className="mt-1 text-[40px] leading-tight font-semibold tracking-[-0.02em]">Hi, {userName}</h1>
          <p className="mt-1 text-base text-neutral-600">Your kitchen, all in one place.</p>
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
          <div className="mt-[72px] grid grid-cols-2 items-start gap-5">
            <div className="flex flex-col gap-5">
              <KitchenHero kitchen={home.kitchen} arrivals={arrivals} size="lg" />
              <UseUpBar />
              <UseSoon items={home.useSoon} today={today} size="lg" />
            </div>
            <div className="-mt-[52px] flex flex-col gap-5">
              <div>
                <SectionTitle lg href="/pantry">At home</SectionTitle>
                <AtHome places={home.places} arrivals={arrivals} size="lg" className="mt-4" />
                <ShoppingRow list={list} lg className="mt-5" />
              </div>
              <RecentlyAdded items={home.recent} today={today} />
            </div>
          </div>
          {recipes.length > 0 && <CookTonight recipes={recipes} items={items} today={today} lg className="mt-10" />}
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
