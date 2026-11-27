"use client";

import Header from "@/components/Header";
import Board from "@/components/Board";
import FirstRun from "@/components/FirstRun";
import GameDock from "@/components/GameDock";
import GameStatus from "@/components/GameStatus";
import MessageStrip from "@/components/MessageStrip";
import VictoryModal from "@/components/VictoryModal";
import LiveAnnouncer from "@/components/LiveAnnouncer";
import BackgroundPattern from "@/components/BackgroundPattern";
import PageTransition from "@/components/PageTransition";
import { useGameStore } from "@/store/gameStore";
import { useEffect } from "react";
import { useHydrated } from "@/lib/useHydrated";

const RESET_HOME_ON_RETURN_KEY = "reset-home-on-return-from-leaderboard";

export default function Home() {
  const generatePuzzle = useGameStore((state) => state.generatePuzzle);
  const status = useGameStore((state) => state.status);
  const firstRunOpen = useGameStore((state) => state.firstRunOpen);
  const closeFirstRun = useGameStore((state) => state.closeFirstRun);
  const hydrated = useHydrated();

  useEffect(() => {
    const shouldReset =
      sessionStorage.getItem(RESET_HOME_ON_RETURN_KEY) === "1";
    if (!shouldReset) return;

    sessionStorage.removeItem(RESET_HOME_ON_RETURN_KEY);
    generatePuzzle();
  }, [generatePuzzle]);

  return (
    <PageTransition>
      <main
        id="main-content"
        data-status={status}
        className="game-shell page-shell bg-theme-bg transition-colors duration-300 z-0"
      >
        <BackgroundPattern />
        <LiveAnnouncer />
        <div className="game-stage">
          <Board />
          <GameStatus />
        </div>
        <div className="game-panel">
          <Header />
          <MessageStrip />
          <GameStatus />
          <GameDock />
          <VictoryModal />
        </div>
        {hydrated && firstRunOpen && (
          <FirstRun onSkip={closeFirstRun} onPlay={closeFirstRun} />
        )}
      </main>
    </PageTransition>
  );
}
