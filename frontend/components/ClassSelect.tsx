"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Droplets,
  Gauge,
  Heart,
  Loader2,
  Play,
  RefreshCw,
  Shield,
  Sparkles,
  Star,
  Sword,
  Wind,
} from "lucide-react";

import { CardOrnaments, RarityBadge } from "@/components/CardFrame";
import { CharacterArt } from "@/components/CharacterArt";
import { getAbilityRarity, getClassRarity } from "@/lib/rarity";
import type { ClassInfo } from "@/lib/types";

interface ClassSelectProps {
  classes: ClassInfo[];
  loading: boolean;
  loadError: string | null;
  startError: string | null;
  startingClassId: string | null;
  onBack: () => void;
  onRetry: () => void;
  onSelect: (classId: string) => void;
}

function abilityMeta(manaCost: number, cooldown: number): string {
  const parts: string[] = [manaCost > 0 ? `${manaCost} MP` : "Free"];
  if (cooldown > 0) {
    parts.push(`${cooldown} turn CD`);
  }
  return parts.join(" · ");
}

function updateHoloPosition(event: ReactPointerEvent<HTMLDivElement>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 100;
  const y = ((event.clientY - bounds.top) / bounds.height) * 100;
  event.currentTarget.style.setProperty("--mx", `${x}%`);
  event.currentTarget.style.setProperty("--my", `${y}%`);
}

export function ClassSelect({
  classes,
  loading,
  loadError,
  startError,
  startingClassId,
  onBack,
  onRetry,
  onSelect,
}: ClassSelectProps) {
  const [flippingId, setFlippingId] = useState<string | null>(null);
  const flipTimer = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const busy =
    startingClassId !== null || (flippingId !== null && startError === null);

  useEffect(() => {
    return () => {
      if (flipTimer.current !== null) {
        window.clearTimeout(flipTimer.current);
      }
    };
  }, []);

  function handleSelect(classId: string) {
    if (busy) {
      return;
    }

    if (flipTimer.current !== null) {
      window.clearTimeout(flipTimer.current);
      flipTimer.current = null;
    }

    setFlippingId(classId);

    // After a failed start the card has already flipped back, so retry
    // immediately and let the parent clear the error to replay the flip.
    if (startError) {
      onSelect(classId);
      return;
    }

    const delay = prefersReducedMotion ? 30 : 680;
    flipTimer.current = window.setTimeout(() => {
      onSelect(classId);
    }, delay);
  }

  return (
    <main
      className="screen class-select-screen"
      aria-labelledby="class-deck-title"
      aria-busy={busy}
    >
      <header className="screen-header">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          <ArrowLeft size={18} />
          Back
        </button>
        <div className="screen-heading">
          <p className="eyebrow">Draft your champion</p>
          <h1 id="class-deck-title">Class Deck</h1>
        </div>
        <span className="header-spacer" aria-hidden="true" />
      </header>

      {loadError && classes.length === 0 ? (
        <div
          className="state-panel error-panel tcg-frame"
          role="alert"
          aria-live="assertive"
        >
          <CardOrnaments />
          <AlertCircle size={28} aria-hidden="true" />
          <h2>The deck could not be loaded</h2>
          <p>{loadError}</p>
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            <RefreshCw size={18} />
            Retry
          </button>
        </div>
      ) : loading && classes.length === 0 ? (
        <div
          className="state-panel tcg-frame"
          role="status"
          aria-live="polite"
        >
          <CardOrnaments />
          <Loader2 size={30} className="spin" aria-hidden="true" />
          <p>Shuffling the class deck...</p>
        </div>
      ) : classes.length === 0 ? (
        <div
          className="state-panel tcg-frame"
          role="status"
          aria-live="polite"
        >
          <CardOrnaments />
          <AlertCircle size={28} aria-hidden="true" />
          <h2>No class cards found</h2>
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            <RefreshCw size={18} />
            Retry
          </button>
        </div>
      ) : (
        <>
          {startError && (
            <div className="error-banner class-start-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{startError}</span>
            </div>
          )}

          <div
            className="class-grid"
            role="list"
            aria-label="Playable class cards"
          >
            {classes.map((characterClass, index) => {
              const rarity = getClassRarity(characterClass.id);
              const flipped =
                startError === null && flippingId === characterClass.id;

              return (
                <motion.div
                  key={characterClass.id}
                  className="class-card-slot"
                  role="listitem"
                  data-rarity={rarity}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: index * 0.08,
                    duration: 0.45,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                  whileHover={flippingId === null ? { y: -7 } : undefined}
                  onPointerMove={updateHoloPosition}
                >
                  <div className="flip-scene">
                    <motion.div
                      className="flip-inner"
                      animate={{ rotateY: flipped ? 180 : 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.68,
                        ease: [0.22, 0.8, 0.2, 1],
                      }}
                    >
                      <div
                        className="class-card-face class-card-front tcg-frame tcg-holo"
                        aria-hidden={flipped || undefined}
                        inert={flipped || undefined}
                      >
                        <CardOrnaments />

                        <div className="card-topline">
                          <RarityBadge rarity={rarity} />
                          <span className="card-set-code">
                            HERO · {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="class-art-panel">
                          <CharacterArt
                            kind={characterClass.id}
                            name={characterClass.name}
                            className="class-art"
                          />
                          <div className="art-badges">
                            <span className="stat-badge stat-atk">
                              <Sword size={13} />
                              <small>ATK</small>
                              <strong>{characterClass.attack}</strong>
                            </span>
                            <span className="stat-badge stat-def">
                              <Shield size={13} />
                              <small>DEF</small>
                              <strong>{characterClass.defense}</strong>
                            </span>
                            <span className="stat-badge stat-hp">
                              <Heart size={13} />
                              <small>HP</small>
                              <strong>{characterClass.hp}</strong>
                            </span>
                          </div>
                        </div>

                        <div className="class-title-row">
                          <div>
                            <p className="eyebrow">Hero card</p>
                            <h2>{characterClass.name}</h2>
                          </div>
                          <span className="class-rank" aria-hidden="true">
                            {rarity === "legendary"
                              ? "★★★"
                              : rarity === "epic"
                                ? "★★"
                                : "★"}
                          </span>
                        </div>
                        <p className="class-description">
                          {characterClass.description}
                        </p>

                        <div className="class-mini-stats">
                          <span>
                            <Droplets size={14} />
                            <small>Mana</small>
                            <strong>{characterClass.mana}</strong>
                          </span>
                          <span>
                            <Gauge size={14} />
                            <small>Speed</small>
                            <strong>{characterClass.speed}</strong>
                          </span>
                          <span>
                            <Star size={14} />
                            <small>Crit</small>
                            <strong>
                              {Math.round(characterClass.crit_chance * 100)}%
                            </strong>
                          </span>
                          <span>
                            <Wind size={14} />
                            <small>Dodge</small>
                            <strong>
                              {Math.round(characterClass.dodge_chance * 100)}%
                            </strong>
                          </span>
                        </div>

                        <ul className="skill-list">
                          {characterClass.abilities.map((ability) => {
                            const abilityRarity = getAbilityRarity(ability.name);
                            return (
                              <li
                                key={ability.name}
                                data-rarity={abilityRarity}
                              >
                                <span className="skill-gem" aria-hidden="true" />
                                <span className="skill-name">{ability.name}</span>
                                <small>
                                  {abilityMeta(
                                    ability.mana_cost,
                                    ability.cooldown,
                                  )}
                                </small>
                              </li>
                            );
                          })}
                        </ul>

                        <button
                          type="button"
                          className="btn btn-primary class-pick"
                          onClick={() => handleSelect(characterClass.id)}
                          disabled={busy}
                          aria-busy={flipped}
                          aria-label={
                            flipped
                              ? `Summoning ${characterClass.name}`
                              : `Flip ${characterClass.name} card and start battle`
                          }
                        >
                          <Play size={18} aria-hidden="true" />
                          {flipped ? "Summoning..." : `Flip ${characterClass.name}`}
                        </button>
                      </div>

                      <div
                        className="class-card-face class-card-back tcg-frame tcg-holo"
                        aria-hidden={!flipped}
                        inert={!flipped || undefined}
                      >
                        <CardOrnaments />
                        <div className="summon-topline">
                          <span>SUMMONING</span>
                          <RarityBadge rarity={rarity} />
                        </div>
                        <div className="summon-art">
                          <CharacterArt
                            kind={characterClass.id}
                            name={characterClass.name}
                          />
                          <Sparkles
                            size={24}
                            className="summon-spark"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="eyebrow">Hero card revealed</p>
                        <h2>{characterClass.name}</h2>
                        <p className="summon-copy">
                          Shuffling the arena deck and preparing your opening
                          hand...
                        </p>
                        <Loader2
                          size={28}
                          className="spin summon-loader"
                          aria-hidden="true"
                        />
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
