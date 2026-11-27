import { describe, expect, it } from "vitest";
import { isPlainLeftClick } from "./navigation";

const plainClick = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  defaultPrevented: false,
};

describe("isPlainLeftClick", () => {
  it("accepts an unmodified left click", () => {
    expect(isPlainLeftClick(plainClick)).toBe(true);
  });

  it("rejects a middle click", () => {
    expect(isPlainLeftClick({ ...plainClick, button: 1 })).toBe(false);
  });

  it.each(["metaKey", "ctrlKey", "shiftKey", "altKey", "defaultPrevented"] as const)(
    "rejects a click with %s",
    (flag) => {
      expect(isPlainLeftClick({ ...plainClick, [flag]: true })).toBe(false);
    },
  );
});
