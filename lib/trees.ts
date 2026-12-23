import { isDate } from "./dates";

export type Tree = {
  id: string;
  name: string;
  species: string;
  planted: string;
  /** Days between waterings once the first year is over. */
  interval: number;
  lat: number;
  lng: number;
  /** Oldest first, at most one a day. */
  waterings: string[];
  sample?: boolean;
};

export const MAX_TEXT = 60;
export const MAX_INTERVAL = 90;

function isNumberBetween(value: unknown, low: number, high: number): value is number {
  return typeof value === "number" && value >= low && value <= high;
}

/** Check a value from outside the app: storage, an imported file or a link. All of them can be edited. */
export function isTree(value: unknown): value is Tree {
  if (typeof value !== "object" || value === null) return false;
  const tree = value as Record<string, unknown>;
  return (
    typeof tree.id === "string" &&
    tree.id !== "" &&
    typeof tree.name === "string" &&
    tree.name.trim() !== "" &&
    tree.name.length <= MAX_TEXT &&
    typeof tree.species === "string" &&
    tree.species.length <= MAX_TEXT &&
    isDate(tree.planted) &&
    Number.isInteger(tree.interval) &&
    isNumberBetween(tree.interval, 1, MAX_INTERVAL) &&
    isNumberBetween(tree.lat, -90, 90) &&
    isNumberBetween(tree.lng, -180, 180) &&
    Array.isArray(tree.waterings) &&
    tree.waterings.every(isDate) &&
    tree.waterings.every((date, i, all) => i === 0 || all[i - 1] < date) &&
    (tree.sample === undefined || typeof tree.sample === "boolean")
  );
}

export function addWatering(tree: Tree, date: string): Tree {
  return { ...tree, waterings: [...new Set([...tree.waterings, date])].sort() };
}

export function removeWatering(tree: Tree, date: string): Tree {
  return { ...tree, waterings: tree.waterings.filter((other) => other !== date) };
}

/** Add imported trees. A tree that is already here keeps its details and gains the missing waterings. */
export function mergeTrees(here: Tree[], imported: Tree[]): Tree[] {
  const merged = new Map(here.map((tree) => [tree.id, tree]));
  for (const tree of imported) {
    const known = merged.get(tree.id);
    merged.set(tree.id, known ? tree.waterings.reduce(addWatering, known) : tree);
  }
  return [...merged.values()];
}
