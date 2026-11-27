import { flushSync } from "react-dom";
import { EASE_DRAWER, prefersReducedMotion } from "./motion";

const REVEAL_MS = 600;

/**
 * Applies a light/dark switch so the new colours spread out of `origin` as a
 * growing circle, the way a light switch floods a room.
 *
 * `apply` runs inside a View Transition and is flushed synchronously, so the
 * store update and the <html> class it drives (DocumentSync's layout effect)
 * both land before the new snapshot is taken. Browsers without View
 * Transitions just switch. Under reduced motion the circle becomes the
 * browser's default crossfade.
 */
export function revealThemeChange(
  origin: Element | null,
  apply: () => void,
): void {
  if (typeof document.startViewTransition !== "function") {
    apply();
    return;
  }

  const root = document.documentElement;
  const reduce = prefersReducedMotion();
  const rect = origin?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  // Far enough to reach the corner furthest from the button.
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  // Never prefix these with `theme-`: DocumentSync strips every `theme-*`
  // class from <html> when the store changes, mid-transition.
  root.classList.add("vt-theme-switching");
  if (!reduce) root.classList.add("vt-theme-reveal");

  const transition = document.startViewTransition(() => {
    flushSync(apply);
  });

  const cleanup = () => {
    root.classList.remove("vt-theme-switching", "vt-theme-reveal");
  };
  // `finished` rejects when `apply` throws; handling both paths keeps that
  // from surfacing as an unhandled rejection.
  transition.finished.then(cleanup, cleanup);

  if (reduce) return;

  transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: REVEAL_MS,
          easing: EASE_DRAWER,
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    // A transition skipped by the browser (tab hidden, another one started)
    // rejects `ready`; the theme has still been applied.
    .catch(() => undefined);
}
