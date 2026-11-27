/**
 * Tiny Web Audio layer for UI feedback.
 *
 * Every sound is synthesized on the fly, so the app ships no audio assets and
 * makes no network requests to play them.
 *
 * Sounds are intentionally not tied to whether a move is correct: the cell tap
 * sounds identical for every state change, so audio can never become an oracle
 * for the puzzle solution. The conflict cue only echoes a clash the board
 * already shows, never the stored solution.
 *
 * The palette follows the roles of bencho.dev/sounds (tick, bump, chord,
 * glitter), re-synthesized here rather than shipped as files.
 */

type Tone = {
  /** Frequency in Hz. */
  freq: number;
  /** Frequency the tone glides to by its end. Omit for a steady pitch. */
  endFreq?: number;
  /** Seconds from the start of the sound until this tone plays. */
  offset: number;
  /** Duration in seconds. */
  duration: number;
  /** Peak gain, before the master gain. */
  peak: number;
  type: OscillatorType;
};

// About +5 dB over the first mix, which was too quiet on phone speakers. The
// loudest overlap (the victory chord) still peaks near 0.35, well clear of
// clipping.
const MASTER_GAIN = 0.32;

// A round, low tick with a short bright transient on top, so it reads as a
// physical press rather than a beep. Fired on every board tap.
const TAP: Tone[] = [
  { freq: 320, endFreq: 196, offset: 0, duration: 0.09, peak: 0.65, type: "sine" },
  { freq: 1400, offset: 0, duration: 0.014, peak: 0.12, type: "triangle" },
];

// Lighter and higher than the tap, so controls never sound like the board.
const BUTTON: Tone[] = [
  { freq: 900, endFreq: 700, offset: 0, duration: 0.035, peak: 0.38, type: "triangle" },
];

// A soft descending bump. Starts a beat late so it lands after the tap that
// caused it instead of masking it.
const CONFLICT: Tone[] = [
  { freq: 392, endFreq: 349.23, offset: 0.05, duration: 0.1, peak: 0.42, type: "sine" },
  { freq: 311.13, endFreq: 261.63, offset: 0.13, duration: 0.16, peak: 0.42, type: "sine" },
];

// Menu: a two-step pop that rises on open and falls on close, so the ear
// hears the panel come and go.
const MENU_OPEN: Tone[] = [
  { freq: 587.33, offset: 0, duration: 0.05, peak: 0.34, type: "triangle" },
  { freq: 880, endFreq: 987.77, offset: 0.045, duration: 0.08, peak: 0.3, type: "triangle" },
];
const MENU_CLOSE: Tone[] = [
  { freq: 783.99, offset: 0, duration: 0.045, peak: 0.28, type: "triangle" },
  { freq: 523.25, endFreq: 466.16, offset: 0.04, duration: 0.07, peak: 0.26, type: "triangle" },
];

// Undo: a quick rewind swoop, pitch sliding down.
const UNDO: Tone[] = [
  { freq: 880, endFreq: 440, offset: 0, duration: 0.11, peak: 0.32, type: "triangle" },
];

// Clear: a brush sweep, three soft steps falling.
const CLEAR: Tone[] = [
  { freq: 1046.5, endFreq: 880, offset: 0, duration: 0.05, peak: 0.22, type: "sine" },
  { freq: 783.99, endFreq: 659.25, offset: 0.045, duration: 0.05, peak: 0.24, type: "sine" },
  { freq: 587.33, endFreq: 440, offset: 0.09, duration: 0.09, peak: 0.26, type: "sine" },
];

// New puzzle: a bright rising roll, like dice settling on a fresh board.
const SHUFFLE: Tone[] = [
  { freq: 523.25, offset: 0, duration: 0.05, peak: 0.26, type: "triangle" },
  { freq: 659.25, offset: 0.05, duration: 0.05, peak: 0.26, type: "triangle" },
  { freq: 783.99, offset: 0.1, duration: 0.05, peak: 0.28, type: "triangle" },
  { freq: 1046.5, offset: 0.15, duration: 0.14, peak: 0.3, type: "triangle" },
];

// Light/dark: a soft chime that climbs into day and settles into night.
const LIGHTS_ON: Tone[] = [
  { freq: 659.25, offset: 0, duration: 0.12, peak: 0.26, type: "sine" },
  { freq: 987.77, offset: 0.07, duration: 0.2, peak: 0.24, type: "sine" },
  { freq: 1318.51, offset: 0.14, duration: 0.24, peak: 0.14, type: "sine" },
];
const LIGHTS_OFF: Tone[] = [
  { freq: 987.77, offset: 0, duration: 0.12, peak: 0.24, type: "sine" },
  { freq: 659.25, offset: 0.07, duration: 0.2, peak: 0.26, type: "sine" },
  { freq: 493.88, offset: 0.14, duration: 0.28, peak: 0.2, type: "sine" },
];

// Page change: an airy swoosh, upward going deeper, downward coming back.
const NAV_FORWARD: Tone[] = [
  { freq: 330, endFreq: 990, offset: 0, duration: 0.16, peak: 0.18, type: "sine" },
  { freq: 1320, offset: 0.1, duration: 0.05, peak: 0.08, type: "triangle" },
];
const NAV_BACK: Tone[] = [
  { freq: 990, endFreq: 330, offset: 0, duration: 0.16, peak: 0.18, type: "sine" },
  { freq: 660, offset: 0.1, duration: 0.05, peak: 0.08, type: "triangle" },
];

// Leaderboard podium: one note per step as bronze, silver and gold land,
// timed to the bars in globals.css (140ms apart, landing ~0.3s in), then a
// sparkle for the champion.
const PODIUM: Tone[] = [
  { freq: 392, offset: 0.3, duration: 0.12, peak: 0.3, type: "triangle" },
  { freq: 523.25, offset: 0.44, duration: 0.12, peak: 0.3, type: "triangle" },
  { freq: 659.25, offset: 0.58, duration: 0.22, peak: 0.34, type: "triangle" },
  { freq: 1567.98, offset: 0.86, duration: 0.1, peak: 0.12, type: "sine" },
  { freq: 2093, offset: 0.92, duration: 0.14, peak: 0.1, type: "sine" },
];

// Score published: a bright two-note "ding-ding".
const SAVED: Tone[] = [
  { freq: 1046.5, offset: 0, duration: 0.1, peak: 0.3, type: "sine" },
  { freq: 1567.98, offset: 0.08, duration: 0.22, peak: 0.28, type: "sine" },
];

// C major arpeggio into a held chord, then a glitter of high partials. The
// only "loud" moment in the game.
const VICTORY: Tone[] = [
  { freq: 523.25, offset: 0, duration: 0.16, peak: 0.5, type: "triangle" },
  { freq: 659.25, offset: 0.09, duration: 0.16, peak: 0.5, type: "triangle" },
  { freq: 783.99, offset: 0.18, duration: 0.16, peak: 0.5, type: "triangle" },
  { freq: 1046.5, offset: 0.27, duration: 0.6, peak: 0.5, type: "triangle" },
  { freq: 659.25, offset: 0.27, duration: 0.6, peak: 0.28, type: "sine" },
  { freq: 783.99, offset: 0.27, duration: 0.6, peak: 0.28, type: "sine" },
  { freq: 2093, offset: 0.36, duration: 0.12, peak: 0.16, type: "sine" },
  { freq: 2637, offset: 0.43, duration: 0.12, peak: 0.14, type: "sine" },
  { freq: 3136, offset: 0.5, duration: 0.14, peak: 0.12, type: "sine" },
  { freq: 4186, offset: 0.58, duration: 0.18, peak: 0.1, type: "sine" },
];

let context: AudioContext | null = null;
let enabled = false;

/**
 * Reflects the store's sound preference. Kept as a module-level flag so the
 * play helpers can stay plain functions callable from event handlers.
 */
export function setSoundEnabled(value: boolean): void {
  enabled = value;
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  if (!context) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }

  // Browsers start the context suspended until a user gesture. Every caller
  // here runs from a click or tap, so resuming is safe.
  if (context.state === "suspended") {
    void context.resume();
  }
  return context;
}

function play(tones: Tone[]): void {
  if (!enabled) return;

  const ctx = getContext();
  if (!ctx) return;

  const start = ctx.currentTime;
  for (const tone of tones) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = tone.type;
    oscillator.frequency.setValueAtTime(tone.freq, start + tone.offset);
    if (tone.endFreq) {
      oscillator.frequency.exponentialRampToValueAtTime(
        tone.endFreq,
        start + tone.offset + tone.duration,
      );
    }

    // Fast attack, exponential decay: reads as a click rather than a beep.
    const peak = tone.peak * MASTER_GAIN;
    gain.gain.setValueAtTime(0.0001, start + tone.offset);
    gain.gain.exponentialRampToValueAtTime(peak, start + tone.offset + 0.008);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      start + tone.offset + tone.duration,
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start + tone.offset);
    oscillator.stop(start + tone.offset + tone.duration + 0.02);
  }
}

/** Board cell tap. Identical for empty, X and queen. */
export function playTap(): void {
  play(TAP);
}

/** Any other interactive control: menu, header actions, modal buttons. */
export function playButton(): void {
  play(BUTTON);
}

/** The menu panel opening or closing. */
export function playMenu(open: boolean): void {
  play(open ? MENU_OPEN : MENU_CLOSE);
}

/** Dock: one move taken back. */
export function playUndo(): void {
  play(UNDO);
}

/** Dock: every queen and mark wiped. */
export function playClear(): void {
  play(CLEAR);
}

/** Dock or victory sheet: a fresh puzzle is on its way. */
export function playShuffle(): void {
  play(SHUFFLE);
}

/** Light/dark switch; `dark` is the mode being switched to. */
export function playLights(dark: boolean): void {
  play(dark ? LIGHTS_OFF : LIGHTS_ON);
}

/** Moving between screens; `forward` goes deeper, otherwise back home. */
export function playNavigate(forward: boolean): void {
  play(forward ? NAV_FORWARD : NAV_BACK);
}

/** The leaderboard podium rising into view. */
export function playPodium(): void {
  play(PODIUM);
}

/** A score made it onto the leaderboard. */
export function playSaved(): void {
  play(SAVED);
}

/** Two queens just started breaking a rule the board already highlights. */
export function playConflict(): void {
  play(CONFLICT);
}

/** Puzzle solved. */
export function playVictory(): void {
  play(VICTORY);
}
