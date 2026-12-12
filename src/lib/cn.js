// Junta classes do Tailwind ignorando valores vazios.
export function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}
