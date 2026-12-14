import { Monitor, Smartphone } from "lucide-react";
import { cn } from "@/lib/cn";

// Seletor "Mobile / Desktop" da demo no navegador do computador.
export function ViewToggle({ view, onChange, className }) {
  const opts = [
    { id: "mobile", label: "Mobile", icon: Smartphone },
    { id: "desktop", label: "Desktop", icon: Monitor },
  ];
  return (
    <div role="radiogroup" aria-label="Demo view" className={cn("flex gap-1 rounded-full bg-white p-1 shadow-[0_0_0_1px_var(--color-border-default)]", className)}>
      {opts.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={view === id}
          onClick={() => view !== id && onChange(id)}
          className={cn(
            "flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
            view === id ? "bg-brand text-white" : "text-fg hover:bg-canvas",
          )}
        >
          <Icon size={18} strokeWidth={2} aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}
