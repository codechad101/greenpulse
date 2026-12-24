import { encode } from "uqr";
import { expect, test } from "vitest";
import { decodePassport, encodePassport, passportLink } from "../lib/passport";
import type { Tree } from "../lib/trees";

const oak: Tree = {
  id: "oak",
  name: "Grandma’s oak 🌳 <b>",
  species: "Quercus robur",
  planted: "2024-03-01",
  interval: 14,
  lat: 37.769041234,
  lng: -122.483521234,
  waterings: ["2024-03-01", "2024-03-08"],
};

function forge(change: (record: unknown[]) => unknown): string {
  const base64 = encodePassport({ ...oak, name: "Oak" }, "2026-01-02");
  const record = JSON.parse(atob(base64.replaceAll("-", "+").replaceAll("_", "/")));
  return btoa(JSON.stringify(change(record) ?? record));
}

test("a tree survives the trip through a link", () => {
  const link = encodePassport(oak, "2026-01-02");
  expect(link).toMatch(/^[\w-]+$/);
  expect(decodePassport(link)).toEqual({
    made: "2026-01-02",
    tree: { ...oak, id: "passport", lat: 37.76904, lng: -122.48352 },
  });
});

test("only the last 10 waterings are in the link", () => {
  const days = Array.from({ length: 28 }, (_, i) => `2024-02-${String(i + 1).padStart(2, "0")}`);
  const read = decodePassport(encodePassport({ ...oak, waterings: days }, "2026-01-02"));
  expect(read?.tree.waterings).toEqual(days.slice(-10));
});

test("the longest names in any script still fit a QR code that a phone can read", () => {
  const waterings = Array.from({ length: 10 }, (_, i) => `2025-12-${i + 10}`);
  for (const letter of ["a", "é", "木", "क"]) {
    const name = letter.repeat(60);
    const longest = { ...oak, planted: "2025-12-01", name, species: name, waterings };
    expect(encodePassport(longest, "2026-01-02").length).toBeLessThan(650);
  }
});

test("the link to a passport stays the same when it is written afresh", () => {
  const link = `https://example.org/tree/#${encodePassport(oak, "2026-01-02")}`;
  expect(passportLink(link, decodePassport(new URL(link).hash.slice(1))!)).toBe(link);
});

test("a passport opened with a very long link still fits in a QR code", () => {
  const padded = JSON.stringify([1, 20455, "\u0001".repeat(60), "Oak", 19783, 14, 37.8, -122.5]) + " ".repeat(5000);
  const passport = decodePassport(btoa(padded))!;
  const link = passportLink(`https://example.org/tree/?${"a".repeat(5000)}#${btoa(padded)}`, passport);
  expect(() => encode(link, { ecc: "M" })).not.toThrow();
  expect(decodePassport(new URL(link).hash.slice(1))).toEqual(passport);
});

test("the forged links below are only broken by their change", () => {
  expect(decodePassport(forge(() => undefined))?.tree.name).toBe("Oak");
});

test.each<[string, (record: unknown[]) => unknown]>([
  ["another format", (record) => void (record[0] = 2)],
  ["no name", (record) => void (record[2] = "")],
  ["a list as a name", (record) => void (record[2] = ["Oak"])],
  ["an impossible date", (record) => void (record[4] = 1e12)],
  ["a text as a date", (record) => void (record[4] = "2024-03-01")],
  ["an empty planting date", (record) => void (record[4] = "")],
  ["a day number written as text", (record) => void (record[4] = "19783")],
  ["half a day", (record) => void (record[4] = 19783.5)],
  ["no day on which it was made", (record) => void (record[1] = null)],
  ["an empty watering", (record) => void (record[8] = null)],
  ["a later watering written as text", (record) => void (record[9] = "19790")],
  ["a place off the map", (record) => void (record[6] = 200)],
  ["waterings out of order", (record) => void record.push(1)],
  ["too many waterings", (record) => void record.push(...Array.from({ length: 9 }, (_, i) => 30000 + i))],
  ["an object instead of a list", () => ({ name: "Oak" })],
])("refuses a link with %s", (_, change) => {
  expect(decodePassport(forge(change))).toBeNull();
});

test.each(["", "%%%", "abc", "eyJ", encodePassport(oak, "2026-01-02").slice(0, -9)])(
  "refuses a damaged link: %j",
  (text) => {
    expect(decodePassport(text)).toBeNull();
  },
);
