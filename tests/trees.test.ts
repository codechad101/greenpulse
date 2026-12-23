import { expect, test } from "vitest";
import { sampleTrees } from "../lib/samples";
import { schedule } from "../lib/schedule";
import { fromText, toText } from "../lib/storage";
import { addWatering, isTree, mergeTrees, removeWatering, type Tree } from "../lib/trees";

const oak: Tree = {
  id: "oak",
  name: "Oak",
  species: "Quercus robur",
  planted: "2024-03-01",
  interval: 14,
  lat: 37.77,
  lng: -122.48,
  waterings: ["2024-03-01", "2024-03-08"],
};

test("saved trees come back unchanged", () => {
  expect(fromText(toText([oak]))).toEqual([oak]);
  expect(fromText(toText([]))).toEqual([]);
});

test.each([
  ["no name", { name: "  " }],
  ["a very long name", { name: "x".repeat(61) }],
  ["a date that does not exist", { planted: "2024-02-30" }],
  ["an interval of zero", { interval: 0 }],
  ["half a day", { interval: 1.5 }],
  ["a place off the map", { lat: 91 }],
  ["a place that is not a number", { lng: Number.NaN }],
  ["a place written as text", { lat: "37" }],
  ["waterings out of order", { waterings: ["2024-03-08", "2024-03-01"] }],
  ["the same watering twice", { waterings: ["2024-03-01", "2024-03-01"] }],
  ["waterings that are not a list", { waterings: "2024-03-01" }],
])("refuses a tree with %s", (_, change) => {
  expect(isTree(oak)).toBe(true);
  expect(isTree({ ...oak, ...change })).toBe(false);
});

test.each([
  ["half a file", '{"version":1,"tre', "damaged"],
  ["something else", '{"hello":1}', "not a GreenPulse file"],
  ["an empty value", "null", "not a GreenPulse file"],
  ["a file from a newer version", '{"version":2,"trees":[]}', "format 2"],
  ["a damaged tree", '{"version":1,"trees":[{}]}', "Tree number 1"],
  ["the same tree twice", toText([oak, oak]), "twice"],
])("explains what is wrong with %s", (_, text, message) => {
  expect(() => fromText(text)).toThrow(message);
});

test("waterings stay in order and count once a day", () => {
  const watered = addWatering(addWatering(oak, "2024-03-05"), "2024-03-05");
  expect(watered.waterings).toEqual(["2024-03-01", "2024-03-05", "2024-03-08"]);
  expect(removeWatering(watered, "2024-03-05")).toEqual(oak);
});

test("importing an old copy never loses anything", () => {
  const renamed = { ...oak, name: "Old oak", waterings: ["2024-03-08", "2024-04-01"] };
  const birch = { ...oak, id: "birch", name: "Birch" };
  expect(mergeTrees([renamed], [oak, birch])).toEqual([
    { ...renamed, waterings: ["2024-03-01", "2024-03-08", "2024-04-01"] },
    birch,
  ]);
});

test.each(["2026-01-01", "2024-02-29", "2026-12-23"])("samples show every status on %s", (today) => {
  const trees = sampleTrees(today);
  expect(trees.every((tree) => isTree(tree) && tree.sample)).toBe(true);
  expect(new Set(trees.map((tree) => schedule(tree, today).status))).toEqual(
    new Set(["late", "today", "later"]),
  );
});
