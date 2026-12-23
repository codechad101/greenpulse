import { expect, test } from "vitest";
import { describe, schedule } from "../lib/schedule";
import type { Tree } from "../lib/trees";

const oak: Tree = {
  id: "oak",
  name: "Oak",
  species: "",
  planted: "2025-06-10",
  interval: 20,
  lat: 0,
  lng: 0,
  waterings: [],
};

function due(change: Partial<Tree>, today = "2026-01-01") {
  return schedule({ ...oak, ...change }, today).due;
}

test("a tree in its first year is due every 7 days", () => {
  expect(due({ waterings: ["2025-12-28"] })).toBe("2026-01-04");
});

test("the interval changes on the first anniversary", () => {
  expect(due({ waterings: ["2026-06-09"] })).toBe("2026-06-16");
  expect(due({ waterings: ["2026-06-10"] })).toBe("2026-06-30");
});

test("only the last watering counts", () => {
  expect(due({ waterings: ["2025-06-10", "2025-12-30"] })).toBe("2026-01-06");
});

test("status changes on the day itself", () => {
  const tree = { ...oak, waterings: ["2026-01-01"] };
  expect(schedule(tree, "2026-01-07")).toEqual({ due: "2026-01-08", days: 1, status: "later" });
  expect(schedule(tree, "2026-01-08")).toEqual({ due: "2026-01-08", days: 0, status: "today" });
  expect(schedule(tree, "2026-01-09")).toEqual({ due: "2026-01-08", days: -1, status: "late" });
});

test("a tree that was never watered is due today, but not before it is planted", () => {
  expect(due({ planted: "2020-01-01" })).toBe("2026-01-01");
  expect(due({ planted: "2026-01-01" })).toBe("2026-01-01");
  expect(due({ planted: "2026-02-01" })).toBe("2026-02-01");
});

test("describes the days in words", () => {
  expect([-2, -1, 0, 1, 14].map(describe)).toEqual([
    "2 days late",
    "1 day late",
    "Water today",
    "Water in 1 day",
    "Water in 14 days",
  ]);
});
