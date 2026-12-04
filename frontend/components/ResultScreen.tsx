"use client";

import { motion } from "framer-motion";
import {
  ChevronRight,
  Coins,
  Gem,
  Heart,
  Home,
  Loader2,
  RotateCcw,
  Skull,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";

import { CardOrnaments, RarityBadge } from "@/components/CardFrame";
import { CharacterArt } from "@/components/CharacterArt";
import type { Progress } from "@/lib/progress";
import type { BattleResult } from "@/lib/types";

interface ResultScreenProps {
  result: BattleResult;
  progress: Progress;
  starting: boolean;
  onNextBattle: () => void;
  onRetry: () => void;
  onHome: () => void;
}

export function ResultScreen({
  result,
  progress,
  starting,
  onNextBattle,
  onRetry,
  onHome,
}: ResultScreenProps) {
  const ResultIcon = result.victory ? Trophy : Skull;
  const rarity = result.victory ? "legendary" : "common";
  const hpPercent =
    result.playerMaxHp > 0
      ? Math.round((result.playerHp / result.playerMaxHp) * 100)
      : 0;

  return (
    <main className="screen result-screen" aria-labelledby="result-title">
      <motion.section
        className={`result-card tcg-frame tcg-holo ${result.victory ? "victory" : "defeat"}`}
        data-rarity={rarity}
        aria-busy={starting}
        initial={{ opacity: 0, y: 26, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <CardOrnaments />

        <div className="result-topline">
          <span>{result.victory ? "VICTORY CARD" : "DEFEAT CARD"}</span>
          <RarityBadge rarity={rarity} />
        </div>

        <div className="result-art-wrap">
          <CharacterArt kind={result.classId} name={result.className} />
          <span className="result-icon" aria-hidden="true">
            <ResultIcon size={32} />
          </span>
          {result.victory && (
            <>
              <Sparkles className="result-spark result-spark-one" size={18} />
              <Sparkles className="result-spark result-spark-two" size={14} />
            </>
          )}
        </div>

        <p className="eyebrow">
          {result.victory ? "Arena cleared" : "Run ended"}
        </p>
        <h1 id="result-title">{result.victory ? "Victory!" : "Defeat"}</h1>
        <p className="result-copy">
          {result.victory
            ? `Your ${result.className} defeated ${result.enemyName} in ${
                result.rounds
              } round${result.rounds === 1 ? "" : "s"}. The card is yours.`
            : `${result.enemyName} bested your ${result.className}. The deck is reshuffled and ready.`}
        </p>

        <div className="result-stats">
          <span>
            <Heart size={16} />
            {result.playerHp} / {result.playerMaxHp} HP
            <small>{hpPercent}%</small>
          </span>
          <span>
            <Trophy size={16} />
            Round {result.rounds}
          </span>
        </div>

        <div className="reward-grid">
          <div className="reward-card" data-rarity="rare">
            <span className="reward-gem">
              <Star size={18} />
            </span>
            <strong>+{result.rewards.xp} XP</strong>
            <small>{progress.xp} total XP</small>
          </div>
          <div className="reward-card" data-rarity="epic">
            <span className="reward-gem">
              <Coins size={18} />
            </span>
            <strong>+{result.rewards.gold} Gold</strong>
            <small>{progress.gold} total gold</small>
          </div>
        </div>

        <p className="result-loot">
          <Gem size={14} />
          {result.victory
            ? "Loot secured · saved to your collection"
            : "No loot this run · retry for another draw"}
        </p>

        <div
          className="result-actions"
          role="group"
          aria-label="Battle result actions"
        >
          <button
            type="button"
            className="btn btn-primary"
            onClick={onNextBattle}
            disabled={starting}
            aria-busy={starting}
          >
            {starting ? (
              <Loader2 size={18} className="spin" aria-hidden="true" />
            ) : (
              <ChevronRight size={18} />
            )}
            {starting ? "Shuffling..." : "Next Battle"}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRetry}
            disabled={starting}
          >
            <RotateCcw size={18} />
            Retry
          </button>
          <button type="button" className="btn btn-ghost" onClick={onHome}>
            <Home size={18} />
            Home
          </button>
        </div>
      </motion.section>
    </main>
  );
}
