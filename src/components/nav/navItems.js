import { ChefHat, House, ListChecks, Package } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", label: "Home", icon: House },
  { href: "/pantry", label: "Pantry", icon: Package },
  { href: "/list", label: "List", icon: ListChecks },
  { href: "/recipes", label: "Recipes", icon: ChefHat },
];

export function isActive(pathname, href) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
