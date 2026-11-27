/** True when the player asked the system for less motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Strong ease-out, mirrors `--ease-out` in globals.css. */
export const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
/** iOS-like settle, mirrors `--ease-drawer` in globals.css. */
export const EASE_DRAWER = "cubic-bezier(0.32, 0.72, 0, 1)";

/**
 * Plays a one-off keyframe animation on an element, e.g. an icon reacting to
 * its button being pressed. Cancels the previous run on the same element so
 * rapid presses restart cleanly instead of stacking. Skipped entirely under
 * reduced motion.
 */
export function nudge(
  element: Element | null,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
): void {
  if (!element || prefersReducedMotion()) return;
  element.getAnimations().forEach((animation) => animation.cancel());
  element.animate(keyframes, options);
}
