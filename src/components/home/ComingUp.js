import Link from "next/link";
import { ComingUpRow } from "@/components/ui/ItemRow";
import { cn } from "@/lib/cn";
import { expiryStatus, expirySentence, shortDate, toneFor } from "@/lib/expiry";

// Lista "Coming up" (ou "Next up" quando nada vence na semana).
export function ComingUp({ items, today, layout = "mobile", limit, className }) {
  const shown = limit ? items.slice(0, limit) : items;
  const row = (i) => {
    const later = expiryStatus(i.expiresOn, today) === "later";
    return {
      name: i.name,
      category: i.category,
      tone: toneFor(i.expiresOn, today),
      expiry: later ? shortDate(i.expiresOn, today) : expirySentence(i.expiresOn, today),
    };
  };

  if (layout === "desktop") {
    return (
      <ul className={cn("overflow-hidden rounded-card bg-surface py-1.5", className)}>
        {shown.map((i, n) => (
          <li key={i.id} className={n > 0 ? "border-t border-neutral-100" : undefined}>
            <Link href={`/pantry?item=${i.id}`} className="press block hover:bg-canvas">
              <ComingUpRow layout="desktop" {...row(i)} />
            </Link>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className={cn("space-y-2", className)}>
      {shown.map((i) => (
        <li key={i.id}>
          <Link href={`/pantry?item=${i.id}`} className="press block">
            <ComingUpRow {...row(i)} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
