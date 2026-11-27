import { t } from "@/lib/i18n";
import { useCountUp } from "@/lib/useCountUp";
import { useGameStore } from "@/store/gameStore";

export default function ScoreTally({ score, runKey }: { score: number; runKey: string }) {
  const locale = useGameStore((state) => state.locale);
  const shownScore = useCountUp(score, runKey);
  const tallied = shownScore === score;

  return (
    <p
      key={tallied ? "tallied" : "counting"}
      role="img"
      className={`font-display text-display font-extrabold text-ink tabular-nums ${tallied ? "animate-tick" : ""}`}
      aria-label={t(locale, "victory.totalAria", { value: score })}
    >
      {shownScore.toLocaleString(locale)}
    </p>
  );
}
