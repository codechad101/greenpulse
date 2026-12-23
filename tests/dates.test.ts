import { afterEach, expect, test, vi } from "vitest";
import { addDays, addYear, isDate, today, toDayNumber } from "../lib/dates";

afterEach(() => {
  vi.unstubAllEnvs();
});

test("accepts real calendar days only", () => {
  expect(isDate("2024-02-29")).toBe(true);
  for (const wrong of ["2025-02-29", "2025-02-30", "2025-13-01", "2025-1-1", "2025-01-01T00:00", "", 20250101, null]) {
    expect(isDate(wrong), String(wrong)).toBe(false);
  }
});

test("adds days across months, years and leap days", () => {
  expect(addDays("2023-12-31", 1)).toBe("2024-01-01");
  expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
  expect(addDays("2024-03-01", -1)).toBe("2024-02-29");
});

test("the first anniversary of a leap day is 1 March", () => {
  expect(addYear("2024-02-29")).toBe("2025-03-01");
  expect(addYear("2025-06-15")).toBe("2026-06-15");
});

test("a day is one day long when the clocks change", () => {
  // The clocks went forward in San Francisco on 8 March 2026.
  vi.stubEnv("TZ", "America/Los_Angeles");
  expect(toDayNumber("2026-03-09") - toDayNumber("2026-03-08")).toBe(1);
  expect(addDays("2026-03-07", 2)).toBe("2026-03-09");
});

test("today is the day where the person is", () => {
  const now = new Date("2026-01-01T03:00:00Z");
  vi.stubEnv("TZ", "America/Los_Angeles");
  expect(today(now)).toBe("2025-12-31");
  vi.stubEnv("TZ", "Asia/Tokyo");
  expect(today(now)).toBe("2026-01-01");
});
