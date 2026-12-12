const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const PLACE_LABEL = { fridge: "Fridge", pantry: "Pantry", freezer: "Freezer" };

// "Thursday, Dec 11"
export function longDate(d) {
  return `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

// "Sunday" se foi nesta semana, senão "Dec 3"
export function pastDay(d, today) {
  const days = Math.round((today - d) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `on ${WEEKDAYS[d.getDay()]}`;
  return `on ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function itemDetail(item) {
  return [item.quantity, PLACE_LABEL[item.place]].filter(Boolean).join(" · ");
}
