export const dayMs = 86400000;
export const ordinal = (date: string) =>
  Date.parse(date + "T00:00:00Z") / dayMs;
export function validDate(date: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(ordinal(date)) &&
    shift(date, 0) === date
  );
}
export function shift(date: string, n: number) {
  return new Date((ordinal(date) + n) * dayMs).toISOString().slice(0, 10);
}
export function label(date: string, long = false) {
  return new Date(date + "T12:00").toLocaleDateString("en-US", {
    weekday: long ? "long" : "short",
    month: long ? "long" : "short",
    day: "numeric",
    year: long ? "numeric" : undefined,
  });
}
export function deadline(end: string, time: string) {
  return Date.parse(end + "T" + (time || "23:59:59.999"));
}
export function countdown(due: number, now: number, done: boolean) {
  if (done) return "Completed";
  const delta = due - now;
  if (delta <= 0) return "Overdue";
  const minutes = Math.floor(delta / 60000),
    hours = Math.floor(minutes / 60);
  if (hours >= 24)
    return Math.floor(hours / 24) + "d " + (hours % 24) + "h remaining";
  if (!minutes) return "Under a minute remaining";
  return (hours ? hours + "h " : "") + (minutes % 60) + "m remaining";
}
export function duration(n: number) {
  return n >= 60
    ? Math.floor(n / 60) + "h" + (n % 60 ? " " + (n % 60) + "m" : "")
    : n + " min";
}
