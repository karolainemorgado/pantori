import Link from "next/link";
import { ChefHat } from "lucide-react";
import { PantryRow } from "@/components/ui/ItemRow";
import { cn } from "@/lib/cn";
import { expiryLabel, toneFor } from "@/lib/expiry";
import { itemDetail } from "@/lib/format";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Card "Use soon": vencidos e o que vence na semana, com atalho para receitas.
export function UseSoon({ items, today, limit = 3, size = "md", className }) {
  const lg = size === "lg";
  const shown = items.slice(0, limit);
  return (
    <section className={cn("rounded-card bg-surface", lg ? "p-3" : "p-2", className)} aria-label="Use soon">
      <div className={cn("flex items-center justify-between", lg ? "px-3 pt-3 pb-1" : "px-3 pt-3 pb-1")}>
        <h2 className={cn("font-semibold tracking-[-0.01em]", lg ? "text-xl" : "text-lg")}>Use soon</h2>
        {items.length > 0 && (
          <Link href="/pantry?show=soon" className="text-sm font-semibold text-brand">
            See all
          </Link>
        )}
      </div>
      {shown.length === 0 ? (
        <p className="px-3 pt-1 pb-3 text-sm text-neutral-600">Nothing expires this week. Nice.</p>
      ) : (
        <ul className="px-3">
          {shown.map((i, n) => (
            <li key={i.id} className={cn(n > 0 && "border-t border-neutral-100")}>
              <Link href={`/pantry?item=${i.id}`} className="press -mx-1.5 block rounded-[18px] hover:bg-canvas">
                <PantryRow
                  name={i.name}
                  category={i.category}
                  detail={itemDetail(i)}
                  expiry={expiryLabel(i.expiresOn, today)}
                  tone={toneFor(i.expiresOn, today)}
                  className="px-1.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href="/recipes" className="press mx-3 mb-1.5 flex items-center gap-2 border-t border-neutral-100 px-0 pt-3 pb-2 text-sm font-semibold text-brand">
        <ChefHat size={18} strokeWidth={2} aria-hidden />
        Cook with these
      </Link>
    </section>
  );
}

// Card "Recently added" (desktop).
export function RecentlyAdded({ items, today, className }) {
  const when = (d) => {
    const days = Math.round((today - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    if (days <= 0) return "Added today";
    if (days === 1) return "Added yesterday";
    return `Added ${MONTHS[d.getMonth()]} ${d.getDate()}`;
  };
  return (
    <section className={cn("rounded-card bg-surface p-3", className)} aria-label="Recently added">
      <div className="flex items-center justify-between px-3 pt-3 pb-1">
        <h2 className="text-xl font-semibold tracking-[-0.01em]">Recently added</h2>
        <Link href="/pantry?sort=recent" className="text-sm font-semibold text-brand">
          See all
        </Link>
      </div>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <Link href={`/pantry?item=${i.id}`} className="press block rounded-[18px] hover:bg-canvas">
              <PantryRow name={i.name} category={i.category} detail={itemDetail(i)} expiry={when(i.addedOn)} tone="muted" className="px-1.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
