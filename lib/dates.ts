// Dates are plain calendar days written as YYYY-MM-DD. Counting them as whole days since 1970 keeps
// time zones and clock changes out of the arithmetic, and as text they still sort in order.

const DAY = 86_400_000;

export function toDayNumber(date: string): number {
  return Date.parse(`${date}T00:00:00Z`) / DAY;
}

export function fromDayNumber(day: number): string {
  return new Date(day * DAY).toISOString().slice(0, 10);
}

export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = toDayNumber(value);
  // Some browsers turn 30 February into 2 March, so the date also has to survive a round trip.
  return Number.isFinite(day) && fromDayNumber(day) === value;
}

export function addDays(date: string, days: number): string {
  return fromDayNumber(toDayNumber(date) + days);
}

/** The first anniversary. For 29 February that is 1 March. */
export function addYear(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year + 1, month - 1, day)).toISOString().slice(0, 10);
}

/** The calendar day where the person is, not the day in Greenwich. */
export function today(now = new Date()): string {
  const [month, day] = [now.getMonth() + 1, now.getDate()];
  return [now.getFullYear(), month, day].map((part) => String(part).padStart(2, "0")).join("-");
}

export function formatDate(date: string): string {
  return new Date(toDayNumber(date) * DAY).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
