import { addDays, addYear, toDayNumber } from "./dates";
import type { Tree } from "./trees";

export const FIRST_YEAR_INTERVAL = 7;
export const DEFAULT_INTERVAL = 14;

export type Status = "late" | "today" | "later";

/** Days until the next watering, counted from a watering on this date. */
export function intervalOn(tree: Tree, date: string): number {
  return date < addYear(tree.planted) ? FIRST_YEAR_INTERVAL : tree.interval;
}

export function schedule(tree: Tree, today: string): { due: string; days: number; status: Status } {
  const last = tree.waterings.at(-1);
  let due: string;
  if (last) {
    due = addDays(last, intervalOn(tree, last));
  } else {
    // With no watering to count from, the tree is due now, or on the day it will be planted.
    due = tree.planted > today ? tree.planted : today;
  }
  const days = toDayNumber(due) - toDayNumber(today);
  return { due, days, status: days < 0 ? "late" : days === 0 ? "today" : "later" };
}

export function describe(days: number): string {
  if (days === 0) return "Water today";
  const count = Math.abs(days) === 1 ? "1 day" : `${Math.abs(days)} days`;
  return days < 0 ? `${count} late` : `Water in ${count}`;
}
