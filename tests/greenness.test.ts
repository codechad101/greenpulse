import { expect, test } from "vitest";
import { isGreen, measureGreen } from "../lib/greenness";

const LEAF = [70, 120, 40, 255];
const SOIL = [110, 80, 60, 255];
const CLEAR = [0, 255, 0, 0];

function image(...pixels: number[][]) {
  return new Uint8ClampedArray(pixels.flat());
}

test("tells leaves from soil, sky, snow and black", () => {
  expect(isGreen(70, 120, 40)).toBe(true);
  expect(isGreen(110, 80, 60)).toBe(false);
  expect(isGreen(120, 170, 230)).toBe(false);
  expect(isGreen(250, 250, 250)).toBe(false);
  expect(isGreen(0, 0, 0)).toBe(false);
});

test("light and shade do not change the answer", () => {
  for (const light of [0.2, 0.5, 1, 2]) {
    expect(isGreen(70 * light, 120 * light, 40 * light)).toBe(true);
    expect(isGreen(110 * light, 80 * light, 60 * light)).toBe(false);
  }
});

test("measures the share of green pixels", () => {
  expect(measureGreen(image(LEAF, SOIL, SOIL, LEAF, SOIL))).toBeCloseTo(0.4);
  expect(measureGreen(image(LEAF))).toBe(1);
  expect(measureGreen(image())).toBe(0);
});

test("transparent pixels do not count", () => {
  expect(measureGreen(image(LEAF, CLEAR, CLEAR, SOIL))).toBe(0.5);
});

test("fades what was not counted and leaves the green as it is", () => {
  const pixels = image(LEAF, SOIL);
  measureGreen(pixels);
  expect([...pixels.slice(0, 4)]).toEqual(LEAF);
  const [red, green, blue] = pixels.slice(4);
  expect(red).toBe(green);
  expect(green).toBe(blue);
  expect(red).toBeGreaterThan(200);
});
