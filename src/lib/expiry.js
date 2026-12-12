// Validade: status, rótulo relativo e cores (tokens de validade do style guide).

const DAY = 24 * 60 * 60 * 1000;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function daysUntil(expiresOn, today) {
  return Math.round((startOfDay(expiresOn) - startOfDay(today)) / DAY);
}

// expired | today | soon (amanhã até 7 dias) | later
export function expiryStatus(expiresOn, today) {
  const days = daysUntil(expiresOn, today);
  if (days < 0) return "expired";
  if (days === 0) return "today";
  if (days <= 7) return "soon";
  return "later";
}

// Data curta: "Dec 20" ou, se for longe, "Mar 2027".
export const fullDate = (date) => {
  const d = new Date(date);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

export function shortDate(date, today) {
  const d = startOfDay(date);
  if (daysUntil(d, today) > 60) return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

// Rótulo curto, como no Figma: "Yesterday", "Today", "Tomorrow", "Sunday", "Dec 20".
export function expiryLabel(expiresOn, today) {
  const days = daysUntil(expiresOn, today);
  if (days === -1) return "Yesterday";
  if (days < -1) return `${-days} days ago`;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 7) return WEEKDAYS[startOfDay(expiresOn).getDay()];
  return shortDate(expiresOn, today);
}

// Rótulo longo da Home: "Expired yesterday", "Expires today", "Tomorrow", "Sunday".
export function expirySentence(expiresOn, today) {
  const days = daysUntil(expiresOn, today);
  if (days === -1) return "Expired yesterday";
  if (days < -1) return `Expired ${-days} days ago`;
  if (days === 0) return "Expires today";
  return expiryLabel(expiresOn, today);
}

// Tom de cor por status. Vermelho para vencido e hoje, âmbar para a semana.
export const EXPIRY_TONE = {
  expired: "red",
  today: "red",
  soon: "amber",
  later: "muted",
};

export const TONE_CLASSES = {
  red: { text: "text-red-600", tile: "bg-red-50", dot: "bg-red-600" },
  amber: { text: "text-amber-700", tile: "bg-amber-50", dot: "bg-amber-600" },
  green: { text: "text-green-700", tile: "bg-green-50", dot: "bg-green-600" },
  muted: { text: "text-neutral-600", tile: "bg-canvas", icon: "text-fg", dot: "bg-neutral-400" },
};

export function toneFor(expiresOn, today) {
  return EXPIRY_TONE[expiryStatus(expiresOn, today)];
}
