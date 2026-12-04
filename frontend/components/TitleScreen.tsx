"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  Coins,
  Play,
  Shield,
  Sparkles,
  Star,
  Sword,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";

import { CardOrnaments } from "@/components/CardFrame";
import { CharacterArt } from "@/components/CharacterArt";
import type { Progress } from "@/lib/progress";

interface TitleScreenProps {
  progress: Progress;
  soundEnabled: boolean;
  onPlay: () => void;
  onTutorial: () => void;
  onToggleSound: () => void;
}

const SHOWCASE = [
  { kind: "warrior", name: "Warrior", rarity: "Rare" },
  { kind: "mage", name: "Mage", rarity: "Epic" },
  { kind: "rogue", name: "Rogue", rarity: "Legendary" },
];

export function TitleScreen({
  progress,
  soundEnabled,
  onPlay,
  onTutorial,
  onToggleSound,
}: TitleScreenProps) {
  return (
    <main className="screen title-screen" aria-labelledby="game-title">
      <div className="title-aura title-aura-left" aria-hidden="true" />
      <div className="title-aura title-aura-right" aria-hidden="true" />
      <div className="title-rune-field" aria-hidden="true" />

      <motion.section
        className="title-card tcg-frame tcg-holo"
        aria-labelledby="game-title"
        initial={{ opacity: 0, y: 26, rotateX: 5 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <CardOrnaments />

        <div className="title-setline">
          <span>ARENA SET</span>
          <i aria-hidden="true" />
          <span>SERIES I</span>
        </div>

        <div className="title-crest" aria-hidden="true">
          <span className="crest-wing crest-wing-left">
            <Sword size={28} />
          </span>
          <span className="crest-core">
            <Shield size={42} />
            <Sparkles size={18} />
          </span>
          <span className="crest-wing crest-wing-right">
            <Sword size={28} />
          </span>
        </div>

        <p className="eyebrow">A stateless arena card adventure</p>
        <h1 className="game-title" id="game-title">
          Text RPG <span>Arena</span>
        </h1>
        <p className="title-copy">
          Draft a champion, read the enemy card, and survive the arena one turn
          at a time.
        </p>

        <div className="title-showcase" aria-hidden="true">
          {SHOWCASE.map((entry, index) => (
            <motion.div
              key={entry.kind}
              className={`showcase-card showcase-${entry.kind}`}
              initial={{ opacity: 0, y: 18, rotate: index === 1 ? 0 : index === 0 ? -8 : 8 }}
              animate={{
                opacity: 1,
                y: 0,
                rotate: index === 1 ? 0 : index === 0 ? -8 : 8,
              }}
              transition={{ delay: 0.22 + index * 0.08, duration: 0.5 }}
            >
              <CharacterArt kind={entry.kind} />
              <span>{entry.name}</span>
              <small>{entry.rarity}</small>
            </motion.div>
          ))}
        </div>

        <div className="title-actions" role="group" aria-label="Main menu">
          <button type="button" className="btn btn-primary btn-large" onClick={onPlay}>
            <Play size={20} />
            Play
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onTutorial}
            aria-haspopup="dialog"
          >
            <BookOpen size={18} />
            Tutorial
          </button>
          <button
            type="button"
            className={`btn btn-secondary sound-toggle${soundEnabled ? "" : " is-muted"}`}
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={
              soundEnabled
                ? "Sound effects on. Press to mute."
                : "Sound effects off. Press to unmute."
            }
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            {soundEnabled ? "Sound on" : "Sound off"}
          </button>
        </div>

        <div
          className="title-record"
          role="group"
          aria-label="Saved progress"
        >
          <span>
            <Trophy size={16} />
            {progress.wins} wins
          </span>
          <span>
            <Coins size={16} />
            {progress.gold} gold
          </span>
          <span>
            <Star size={16} />
            {progress.xp} XP
          </span>
        </div>

        <div className="title-footer">
          <span>FOIL EDITION</span>
          <span>·</span>
          <span>1 PLAYER</span>
          <span>·</span>
          <span>∞ BATTLES</span>
        </div>
      </motion.section>
    </main>
  );
}
