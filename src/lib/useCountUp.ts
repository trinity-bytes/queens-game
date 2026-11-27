import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./motion";

// Exported so the victory sheet can time its badges to the end of the tally.
export const TALLY_DELAY_MS = 250;
export const TALLY_DURATION_MS = 900;

/** The number shown `elapsed` ms into a count of `duration` ms. */
export function countUpValueAt(
  target: number,
  elapsed: number,
  duration: number,
): number {
  const progress = Math.min(1, Math.max(0, elapsed / duration));
  // easeOutCubic: fast at first, the last digits settle slowly.
  return Math.round(target * (1 - Math.pow(1 - progress, 3)));
}

interface CountUpOptions {
  /** Milliseconds the count takes once it starts. */
  duration?: number;
  /** Milliseconds to wait first, e.g. for the container to finish arriving. */
  delay?: number;
}

/**
 * Counts from 0 up to `target`, the way a game tallies a score. `runKey`
 * identifies one count: a new key starts again from 0, `null` means idle and
 * returns the target as is. Reduced motion skips straight to the target.
 */
export function useCountUp(
  target: number,
  runKey: string | null,
  { duration = TALLY_DURATION_MS, delay = TALLY_DELAY_MS }: CountUpOptions = {},
): number {
  const [shown, setShown] = useState<{ key: string; value: number } | null>(
    null,
  );

  useEffect(() => {
    if (runKey === null || prefersReducedMotion()) return;

    let frame = 0;
    const startAt = performance.now() + delay;
    const step = (now: number) => {
      if (now < startAt) {
        frame = requestAnimationFrame(step);
        return;
      }
      const elapsed = now - startAt;
      const value = countUpValueAt(target, elapsed, duration);
      setShown((prev) =>
        prev?.key === runKey && prev.value === value ? prev : { key: runKey, value },
      );
      if (elapsed < duration) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frame);
  }, [target, runKey, duration, delay]);

  if (runKey === null || prefersReducedMotion()) return target;
  return shown?.key === runKey ? shown.value : 0;
}
