import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./motion";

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
  { duration = 900, delay = 250 }: CountUpOptions = {},
): number {
  const [shown, setShown] = useState<{ key: string; value: number } | null>(
    null,
  );

  useEffect(() => {
    if (runKey === null || prefersReducedMotion()) return;

    let frame = 0;
    const startAt = performance.now() + delay;
    const step = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - startAt) / duration));
      // easeOutCubic: fast at first, the last digits settle slowly.
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown({ key: runKey, value: Math.round(target * eased) });
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frame);
  }, [target, runKey, duration, delay]);

  if (runKey === null || prefersReducedMotion()) return target;
  return shown?.key === runKey ? shown.value : 0;
}
