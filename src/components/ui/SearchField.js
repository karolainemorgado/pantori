import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

// Campo de busca da despensa (Search · v4).
export function SearchField({ placeholder = "Search the pantry", className, ...props }) {
  return (
    <label
      className={cn(
        "flex h-13 items-center gap-2.5 rounded-full bg-surface px-[18px] focus-within:outline-2 focus-within:outline-ultramar-600",
        className,
      )}
    >
      <Search size={20} strokeWidth={2} className="shrink-0 text-neutral-500" aria-hidden />
      <span className="sr-only">{placeholder}</span>
      <input
        type="search"
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-neutral-500 focus-visible:outline-none!"
        {...props}
      />
    </label>
  );
}
