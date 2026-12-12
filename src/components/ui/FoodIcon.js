import {
  Apple,
  Bean,
  Beef,
  Carrot,
  Cookie,
  Croissant,
  Egg,
  Fish,
  LeafyGreen,
  Milk,
  Package,
  Soup,
  Wheat,
} from "lucide-react";

// Ícone automático por categoria (PRD: a pessoa não escolhe o ícone).
export const CATEGORY_ICONS = {
  dairy: Milk,
  eggs: Egg,
  vegetables: Carrot,
  greens: LeafyGreen,
  fruit: Apple,
  meat: Beef,
  fish: Fish,
  grains: Wheat,
  bakery: Croissant,
  snacks: Cookie,
  legumes: Bean,
  canned: Soup,
  other: Package,
};

export function FoodIcon({ category, ...props }) {
  const Icon = CATEGORY_ICONS[category] ?? Package;
  return <Icon strokeWidth={2} aria-hidden {...props} />;
}
