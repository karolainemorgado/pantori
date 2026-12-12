import { Camera, ChefHat, ChevronRight, ImageIcon, Settings } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CircleButton } from "@/components/ui/CircleButton";
import { Chip } from "@/components/ui/Chip";
import { DayPill } from "@/components/ui/DayPill";
import { EstimatedBadge } from "@/components/ui/EstimatedBadge";
import { FilterChip } from "@/components/ui/FilterChip";
import { ComingUpRow, PantryRow } from "@/components/ui/ItemRow";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { SearchField } from "@/components/ui/SearchField";
import { Fab } from "@/components/nav/Fab";
import { FloatingNav } from "@/components/nav/FloatingNav";
import { Sidebar } from "@/components/nav/Sidebar";

export const metadata = { title: "Components · Pantori" };

// Página de conferência dos componentes base (só para desenvolvimento).
function Section({ title, children }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xs font-bold tracking-[0.08em] text-neutral-500 uppercase">{title}</h2>
      {children}
    </section>
  );
}

export default function ComponentsPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-12 px-5 py-10">
      <header>
        <p className="text-sm font-medium text-neutral-500">Pantori · dev</p>
        <h1 className="text-[30px] font-semibold tracking-[-0.02em]">Base components v4</h1>
      </header>

      <div className="grid gap-12 md:grid-cols-2">
        <Section title="Button">
          <div className="w-[350px] space-y-4">
            <Button>Add to shopping list</Button>
            <Button icon={Camera}>Open camera</Button>
            <Button variant="secondary">Add to pantry instead</Button>
            <Button variant="secondary" icon={ImageIcon}>Upload a photo</Button>
            <Button disabled>Disabled</Button>
          </div>
        </Section>

        <Section title="Circle buttons, chips, filters">
          <div className="flex items-center gap-3">
            <CircleButton icon={Settings} size={44} label="Settings" />
            <CircleButton icon={ChevronRight} size={48} label="Open fridge" />
            <CircleButton icon={ChefHat} size={62} tone="brand" label="Cook with these" />
            <CircleButton icon={ChefHat} size={72} tone="brand" label="Cook with these" />
          </div>
          <div className="flex flex-wrap items-center gap-2 rounded-card bg-brand p-4">
            <Chip variant="onBrand">Milk</Chip>
            <Chip variant="onBrand">Spinach</Chip>
            <Chip variant="onBrand">Chicken</Chip>
          </div>
          <div className="flex items-center gap-2">
            <Chip>6 items</Chip>
            <FilterChip label="All" count={37} active />
            <FilterChip label="Fridge" count={12} />
            <EstimatedBadge />
          </div>
          <SearchField className="w-[350px]" />
        </Section>

        <Section title="Day pills">
          <div className="flex gap-[3px] rounded-card bg-surface p-5">
            <DayPill day={10} weekday="Wed" dots={["red"]} />
            <DayPill day={11} weekday="Thu" today dots={["red", "red"]} />
            <DayPill day={12} weekday="Fri" dots={["amber"]} />
          </div>
          <div className="flex gap-3 rounded-card bg-surface p-5">
            <DayPill size="lg" day={10} weekday="Wed" dots={["red"]} />
            <DayPill size="lg" day={11} weekday="Thu" today dots={["red", "red"]} />
            <DayPill size="lg" day={14} weekday="Sun" dots={["amber", "amber"]} />
          </div>
        </Section>

        <Section title="Rows">
          <div className="w-[350px] space-y-2">
            <ComingUpRow name="Milk" category="dairy" expiry="Expires today" tone="red" />
            <ComingUpRow name="Chicken thighs" category="meat" expiry="Tomorrow" tone="amber" />
          </div>
          <div className="w-[350px] overflow-hidden rounded-card bg-surface py-1.5">
            <PantryRow name="Greek yogurt" category="other" detail="1 pot · Fridge" expiry="Yesterday" tone="red" />
            <PantryRow name="Eggs" category="eggs" detail="6 · Fridge" expiry="Sunday" tone="amber" estimated className="border-t border-neutral-100" />
          </div>
          <div className="w-full max-w-[550px] overflow-hidden rounded-card bg-surface py-1.5">
            <ComingUpRow layout="desktop" name="Spinach" category="greens" expiry="Expires today" tone="red" />
            <ComingUpRow layout="desktop" name="Sourdough bread" category="bakery" expiry="Sunday" tone="amber" className="border-t border-neutral-100" />
          </div>
        </Section>

        <Section title="Notched shapes">
          <div className="relative h-[236px] w-[350px]">
            <NotchedShape variant="hero" />
            <CircleButton icon={ChefHat} size={62} tone="brand" label="Cook" className="absolute right-0 bottom-0" />
          </div>
          <div className="relative h-[212px] w-[170px]">
            <NotchedShape variant="fridge" initial={{ w: 170, h: 212 }} />
            <CircleButton icon={ChevronRight} size={48} label="Open" className="absolute top-0 right-0" />
          </div>
        </Section>

        <Section title="Navigation">
          <div className="flex items-center gap-3">
            <FloatingNav active="Home" />
            <Fab />
            <Fab type="scan" />
          </div>
          <Sidebar homeName="Ana & Lucas" active="Home" className="h-[640px]" />
        </Section>
      </div>
    </main>
  );
}
