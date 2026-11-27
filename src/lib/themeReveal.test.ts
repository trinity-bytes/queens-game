import { afterEach, describe, expect, it, vi } from "vitest";
import { revealThemeChange } from "./themeReveal";

function stubTransition(finished: Promise<void>) {
  const classes = new Set<string>();
  vi.stubGlobal("window", {
    innerWidth: 400,
    innerHeight: 800,
    matchMedia: () => ({ matches: true }),
  });
  vi.stubGlobal("document", {
    documentElement: {
      classList: {
        add: (...names: string[]) => names.forEach((name) => classes.add(name)),
        remove: (...names: string[]) =>
          names.forEach((name) => classes.delete(name)),
      },
    },
    startViewTransition: () => ({ finished, ready: Promise.resolve() }),
  });
  return classes;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("revealThemeChange", () => {
  it("clears the switching classes once the transition finishes", async () => {
    const classes = stubTransition(Promise.resolve());

    revealThemeChange(null, () => undefined);
    expect(classes.has("vt-theme-switching")).toBe(true);

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(classes.size).toBe(0);
  });

  it("clears them without an unhandled rejection when the update fails", async () => {
    const unhandled = vi.fn();
    globalThis.addEventListener("unhandledrejection", unhandled);
    const classes = stubTransition(Promise.reject(new Error("update threw")));

    revealThemeChange(null, () => undefined);

    await new Promise((resolve) => setTimeout(resolve, 0));
    globalThis.removeEventListener("unhandledrejection", unhandled);
    expect(classes.size).toBe(0);
    expect(unhandled).not.toHaveBeenCalled();
  });
});
