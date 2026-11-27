import { expect, it } from "vitest";
import { countUpValueAt } from "./useCountUp";

it.each([
  [-100, 0],
  [0, 0],
  [250, 58],
  [500, 88],
  [1000, 100],
  [1100, 100],
])("tallies a score of 100 after %i ms as %i", (elapsed, expected) => {
  expect(countUpValueAt(100, elapsed, 1000)).toBe(expected);
});
