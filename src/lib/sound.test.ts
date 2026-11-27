import { describe, expect, it } from "vitest";
import { levelAt, MIX_CEILING, mixLevel, SOUNDS } from "./sound";

describe("sound mix", () => {
  it.each(Object.entries(SOUNDS))("%s stays under the ceiling", (_, tones) => {
    expect(mixLevel([{ tones, at: 0 }])).toBeLessThan(MIX_CEILING);
  });

  it("keeps the winning tap and the victory fanfare under the ceiling", () => {
    // The last tap and the first victory note land at about the same instant.
    for (const at of [0, 0.005, 0.01, 0.02, 0.05]) {
      expect(
        mixLevel([
          { tones: SOUNDS.TAP, at: 0 },
          { tones: SOUNDS.VICTORY, at },
        ]),
      ).toBeLessThan(MIX_CEILING);
    }
  });

  it("holds the tap near its peak long enough to be heard", () => {
    const tap = [{ tones: SOUNDS.TAP, at: 0 }];
    // 30ms in, the old immediate decay had already lost about 27 dB.
    expect(levelAt(tap, 0.03)).toBeGreaterThan(mixLevel(tap) * 0.4);
  });
});
