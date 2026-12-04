"use client";

import { useEffect, useRef, useState } from "react";

import { BattleScreen } from "@/components/BattleScreen";
import { ClassSelect } from "@/components/ClassSelect";
import { ResultScreen } from "@/components/ResultScreen";
import { TitleScreen } from "@/components/TitleScreen";
import { TutorialModal } from "@/components/TutorialModal";
import { errorMessage, getClasses, startBattle, takeAction } from "@/lib/api";
import {
  EMPTY_PROGRESS,
  loadProgress,
  saveProgress,
  type Progress,
} from "@/lib/progress";
import type { BattleResponse, BattleResult, ClassInfo } from "@/lib/types";
import { useSound } from "@/lib/use-sound";

type Screen = "title" | "class-select" | "battle" | "result";

const CLASS_ORDER = ["warrior", "mage", "rogue"];

export default function Page() {
  const [screen, setScreen] = useState<Screen>("title");
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [classesLoading, setClassesLoading] = useState(false);
  const [classesError, setClassesError] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [startingClassId, setStartingClassId] = useState<string | null>(null);
  const [battle, setBattle] = useState<BattleResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [result, setResult] = useState<BattleResult | null>(null);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [progressLoaded, setProgressLoaded] = useState(false);
  const startRequestId = useRef(0);

  const { soundEnabled, toggleSound, play } = useSound();
  const selectedClass =
    classes.find((characterClass) => characterClass.id === selectedClassId) ??
    null;
  const starting = startingClassId !== null;

  useEffect(() => {
    setProgress(loadProgress());
    setProgressLoaded(true);
  }, []);

  useEffect(() => {
    if (progressLoaded) {
      saveProgress(progress);
    }
  }, [progress, progressLoaded]);

  async function loadClasses() {
    if (classesLoading) {
      return;
    }

    setClassesLoading(true);
    setClassesError(null);
    try {
      const data = await getClasses();
      const sorted = [...data].sort(
        (left, right) =>
          CLASS_ORDER.indexOf(left.id) - CLASS_ORDER.indexOf(right.id),
      );
      setClasses(sorted);
    } catch (error) {
      setClassesError(errorMessage(error));
    } finally {
      setClassesLoading(false);
    }
  }

  function handlePlay() {
    play("click");
    startRequestId.current += 1;
    setStartError(null);
    setScreen("class-select");
    if (classes.length === 0) {
      void loadClasses();
    }
  }

  function handleBackToTitle() {
    play("click");
    startRequestId.current += 1;
    setStartingClassId(null);
    setStartError(null);
    setScreen("title");
  }

  function handleTutorial() {
    play("click");
    setTutorialOpen(true);
  }

  function closeTutorial() {
    play("click");
    setTutorialOpen(false);
  }

  function handleToggleSound() {
    play("click");
    toggleSound();
  }

  function finishBattle(
    data: BattleResponse,
    classId: string,
    className: string,
  ) {
    const victory = data.state.winner === "player";
    // Default Arena encounter rewards; defeated runs earn nothing.
    const rewards = victory ? { xp: 30, gold: 20 } : { xp: 0, gold: 0 };

    setProgress((previous) => ({
      xp: previous.xp + rewards.xp,
      gold: previous.gold + rewards.gold,
      wins: previous.wins + (victory ? 1 : 0),
      battles: previous.battles + 1,
    }));
    setBattle(data);
    setResult({
      victory,
      rewards,
      rounds: data.state.round,
      playerHp: data.state.player.hp,
      playerMaxHp: data.state.player.max_hp,
      enemyName: data.state.enemy.name,
      classId,
      className,
    });
    setScreen("result");
    play(victory ? "victory" : "defeat");
  }

  async function beginBattle(classId: string) {
    if (startingClassId) {
      return;
    }

    const requestId = startRequestId.current + 1;
    startRequestId.current = requestId;
    setStartingClassId(classId);
    setStartError(null);
    setActionError(null);
    try {
      const data = await startBattle(classId);
      if (requestId !== startRequestId.current) {
        return;
      }

      const classInfo = classes.find((entry) => entry.id === classId);
      setSelectedClassId(classId);

      if (data.state.finished) {
        finishBattle(data, classId, classInfo?.name ?? data.state.player.name);
        return;
      }

      setBattle(data);
      setResult(null);
      setScreen("battle");
      play("start");
    } catch (error) {
      if (requestId !== startRequestId.current) {
        return;
      }
      setStartError(errorMessage(error));
      setResult(null);
      setScreen("class-select");
      play("error");
    } finally {
      if (requestId === startRequestId.current) {
        setStartingClassId(null);
      }
    }
  }

  async function handleAction(action: string) {
    if (!battle || busy || battle.state.finished) {
      return;
    }
    if (battle.state.turn_order[battle.state.turn_index] !== "player") {
      return;
    }

    setBusy(true);
    setActionError(null);
    play("click");

    try {
      const data = await takeAction(battle.state, action);
      setBattle(data);
      play(action.toLowerCase().includes("heal") ? "heal" : "hit");
    } catch (error) {
      setActionError(errorMessage(error));
      play("error");
    } finally {
      setBusy(false);
    }
  }

  function handleBattleFinished(data: BattleResponse) {
    finishBattle(
      data,
      selectedClassId ?? data.state.player.kind,
      selectedClass?.name ?? data.state.player.name,
    );
  }

  function startAgain() {
    const classId = selectedClassId ?? result?.classId;
    if (!classId) {
      setScreen("class-select");
      return;
    }
    play("click");
    void beginBattle(classId);
  }

  function handleHome() {
    play("click");
    startRequestId.current += 1;
    setScreen("title");
    setBattle(null);
    setResult(null);
    setSelectedClassId(null);
    setStartError(null);
    setActionError(null);
    setBusy(false);
    setStartingClassId(null);
  }

  return (
    <>
      <p className="sr-only" role="status" aria-live="polite">
        {screen === "title"
          ? "Title screen"
          : screen === "class-select"
            ? "Class select screen"
            : screen === "battle"
              ? "Battle screen"
              : result?.victory
                ? "Victory result screen"
                : "Defeat result screen"}
      </p>

      {screen === "title" && (
        <TitleScreen
          progress={progress}
          soundEnabled={soundEnabled}
          onPlay={handlePlay}
          onTutorial={handleTutorial}
          onToggleSound={handleToggleSound}
        />
      )}

      {screen === "class-select" && (
        <ClassSelect
          classes={classes}
          loading={classesLoading}
          loadError={classesError}
          startError={startError}
          startingClassId={startingClassId}
          onBack={handleBackToTitle}
          onRetry={() => void loadClasses()}
          onSelect={(classId) => void beginBattle(classId)}
        />
      )}

      {screen === "battle" && battle && (
        <BattleScreen
          battle={battle}
          classInfo={selectedClass}
          busy={busy}
          error={actionError}
          onAction={(action) => void handleAction(action)}
          onDismissError={() => {
            play("click");
            setActionError(null);
          }}
          onFinished={handleBattleFinished}
        />
      )}

      {screen === "result" && result && (
        <ResultScreen
          result={result}
          progress={progress}
          starting={starting}
          onNextBattle={startAgain}
          onRetry={startAgain}
          onHome={handleHome}
        />
      )}

      {tutorialOpen && <TutorialModal onClose={closeTutorial} />}
    </>
  );
}
