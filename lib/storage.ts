import { isTree, type Tree } from "./trees";

const KEY = "greenpulse";
const VERSION = 1;

export function toText(trees: Tree[]): string {
  return JSON.stringify({ version: VERSION, trees }, null, 2);
}

/** Read saved or imported text. Throws an error that can be shown to the person. */
export function fromText(text: string): Tree[] {
  let file: { version?: unknown; trees?: unknown } | null;
  try {
    file = JSON.parse(text);
  } catch {
    throw new Error("It is damaged, or it is not a GreenPulse file.");
  }
  if (typeof file?.version !== "number" || !Array.isArray(file.trees)) {
    throw new Error("It is not a GreenPulse file.");
  }
  if (file.version !== VERSION) {
    throw new Error(`It was saved in format ${file.version}, and this page only knows ${VERSION}.`);
  }
  const damaged = file.trees.findIndex((tree) => !isTree(tree));
  if (damaged !== -1) throw new Error(`Tree number ${damaged + 1} in it is damaged.`);
  const trees: Tree[] = file.trees;
  if (new Set(trees.map((tree) => tree.id)).size < trees.length) {
    throw new Error("It has the same tree twice.");
  }
  return trees;
}

// Some browsers refuse to store anything, for example in private windows. The trees then live here
// until the page is closed.
let unsaved: string | null = null;
const listeners = new Set<() => void>();

export function readSaved(): string | null {
  if (unsaved !== null) return unsaved;
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** Returns false if the browser refused to keep the trees. */
export function save(trees: Tree[]): boolean {
  const text = toText(trees);
  try {
    localStorage.setItem(KEY, text);
    unsaved = null;
  } catch {
    unsaved = text;
  }
  listeners.forEach((listener) => listener());
  return unsaved === null;
}

/** Calls back after every change, also when it was made in another tab. */
export function onChange(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
