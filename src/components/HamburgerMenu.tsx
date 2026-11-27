import { useState, useEffect, useRef } from "react";
import NavLink from "@/components/NavLink";
import { Award, CircleHelp, Volume2, VolumeX } from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import { getLanguageOptions, t } from "@/lib/i18n";
import { playButton, playMenu } from "@/lib/sound";
import { useHydrated } from "@/lib/useHydrated";

interface HamburgerMenuProps {
  inHeader?: boolean;
}

function Bars() {
  return (
    <span
      aria-hidden="true"
      className="menu-bars w-[18px] h-[14px] flex flex-col justify-between"
    >
      <span className="block h-[3px] rounded-[3px] bg-ink" />
      <span className="block h-[3px] rounded-[3px] bg-ink" />
      <span className="block h-[3px] rounded-[3px] bg-ink" />
    </span>
  );
}

export default function HamburgerMenu({
  inHeader = false,
}: HamburgerMenuProps) {
  const locale = useGameStore((state) => state.locale);
  const setLocale = useGameStore((state) => state.setLocale);
  const soundEnabled = useGameStore((state) => state.soundEnabled);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const languageOptions = getLanguageOptions();

  // The stored preference is only known on the client, so the switch renders
  // in its "off" state until after hydration.
  const soundOn = useHydrated() && soundEnabled;

  // Every way of closing the menu sounds the same, so the ear can tell it shut.
  const setMenuOpen = (open: boolean) => {
    playMenu(open);
    setIsOpen(open);
  };

  const handleToggleSound = () => {
    toggleSound();
    // Play the confirmation only when turning it on, and after the store has
    // enabled playback, so the user hears exactly what they just opted into.
    if (!soundEnabled) playButton();
  };

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        playMenu(false);
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Close menu on escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        playMenu(false);
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      className={
        inHeader
          ? "relative"
          : "fixed z-50 top-[calc(env(safe-area-inset-top)+1rem)] left-[calc(env(safe-area-inset-left)+1rem)]"
      }
      ref={menuRef}
    >
      <button
        ref={buttonRef}
        onClick={() => setMenuOpen(!isOpen)}
        className={
          inHeader
            ? "press press-icon w-11 h-11 -ml-1 rounded-xl flex items-center justify-center hover:bg-icon-bg"
            : "press press-icon w-11 h-11 rounded-2xl bg-card shadow-[0_6px_18px_rgba(18,58,94,0.1)] flex items-center justify-center hover:brightness-95"
        }
        aria-label={isOpen ? t(locale, "menu.close") : t(locale, "menu.open")}
        aria-expanded={isOpen}
      >
        <Bars />
      </button>

      {/* Dropdown Menu */}
      <div
        data-open={isOpen}
        className="menu-panel absolute top-full left-0 mt-3 w-64 bg-card rounded-3xl shadow-[0_16px_34px_rgba(18,58,94,0.18)] overflow-hidden z-50"
      >
        <nav className="flex flex-col">
          <NavLink
            href="/tutorial"
            direction="forward"
            onClick={() => setIsOpen(false)}
            style={{ "--i": 0 } as React.CSSProperties}
            className="menu-item flex items-center gap-3 px-4 py-[15px] border-b border-black/[0.04] dark:border-white/[0.06] hover:bg-icon-bg"
          >
            <span className="w-[34px] h-[34px] rounded-xl bg-icon-bg flex items-center justify-center text-ink">
              <CircleHelp className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-extrabold text-ink text-sm">
              {t(locale, "menu.howToPlay")}
            </span>
          </NavLink>
          <NavLink
            href="/credits"
            direction="forward"
            onClick={() => setIsOpen(false)}
            style={{ "--i": 1 } as React.CSSProperties}
            className="menu-item flex items-center gap-3 px-4 py-[15px] border-b border-black/[0.04] dark:border-white/[0.06] hover:bg-icon-bg"
          >
            <span className="w-[34px] h-[34px] rounded-xl bg-icon-bg flex items-center justify-center text-ink">
              <Award className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-extrabold text-ink text-sm">
              {t(locale, "menu.credits")}
            </span>
          </NavLink>
          <button
            type="button"
            onClick={handleToggleSound}
            role="switch"
            aria-checked={soundOn}
            style={{ "--i": 2 } as React.CSSProperties}
            className="menu-item flex items-center gap-3 px-4 py-[15px] border-b border-black/[0.04] dark:border-white/[0.06] hover:bg-icon-bg text-left"
          >
            <span className="w-[34px] h-[34px] rounded-xl bg-icon-bg flex items-center justify-center text-ink">
              {/* Keyed so the new icon mounts and spins in. */}
              {soundOn ? (
                <Volume2 key="on" className="w-4 h-4 animate-icon-swap" />
              ) : (
                <VolumeX key="off" className="w-4 h-4 animate-icon-swap" />
              )}
            </span>
            <span className="font-extrabold text-ink text-sm">
              {t(locale, "menu.sound")}
            </span>
            <span
              key={soundOn ? "on" : "off"}
              className={`animate-pop ml-auto text-micro font-extrabold uppercase tracking-wider px-2 py-1 rounded-lg ${
                soundOn
                  ? "bg-badge-flawless-bg text-badge-flawless"
                  : "bg-chip-bg text-muted"
              }`}
            >
              {t(locale, soundOn ? "menu.soundOn" : "menu.soundOff")}
            </span>
          </button>
          <div
            className="menu-item px-4 py-[15px]"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            <label
              htmlFor="language-select"
              className="block text-micro font-extrabold uppercase tracking-wider text-muted mb-2"
            >
              {t(locale, "menu.language")}
            </label>
            <select
              id="language-select"
              value={locale}
              onChange={(event) =>
                setLocale(event.target.value as typeof locale)
              }
              className="w-full rounded-xl bg-chip-bg text-ink px-3 py-2.5 text-sm font-bold border-0"
            >
              {languageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </nav>
      </div>
    </div>
  );
}
