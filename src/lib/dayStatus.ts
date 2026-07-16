export function dayStatus(date: Date | null, now: Date = new Date()): "past" | "today" | "future" {
  if (!date) return "future";
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) return "today";
  return date < now ? "past" : "future";
}
