"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useReducedMotion,
} from "framer-motion";
import {
  AlertCircle,
  BookOpen,
  Clock,
  Crosshair,
  Droplets,
  Flame,
  Gem,
  Heart,
  HeartPulse,
  Loader2,
  Shield,
  Skull,
  Snowflake,
  Sparkles,
  Sword,
  Swords,
  Trophy,
  Wind,
  X,
  Zap,
} from "lucide-react";

import { CardOrnaments, RarityBadge } from "@/components/CardFrame";
import { CharacterArt } from "@/components/CharacterArt";
import {
  getAbilityRarity,
  getClassRarity,
  getEnemyRarity,
  type Rarity,
} from "@/lib/rarity";
import type {
  BattleResponse,
  BattleState,
  CharacterState,
  ClassInfo,
} from "@/lib/types";

interface BattleScreenProps {
  battle: BattleResponse;
  classInfo: ClassInfo | null;
  busy: boolean;
  error: string | null;
  onAction: (action: string) => void;
  onDismissError: () => void;
  onFinished: (battle: BattleResponse) => void;
}

type Side = "player" | "enemy";
type EffectKind = "damage" | "crit" | "heal" | "miss";
type CombatControls = ReturnType<typeof useAnimationControls>;

interface CombatEvent {
  side: Side;
  actor: Side | null;
  kind: EffectKind;
  amount: number;
}

interface FloatingEffect extends CombatEvent {
  id: number;
}

let effectSequence = 0;

function clampPercent(value: number, maximum: number): number {
  if (maximum <= 0) {
    return 0;
  }
  return Math.min(100, Math.max(0, (value / maximum) * 100));
}

function otherSide(side: Side): Side {
  return side === "player" ? "enemy" : "player";
}

function sideForName(
  line: string,
  playerName: string,
  enemyName: string,
): Side | null {
  if (line.startsWith(`${playerName} `)) {
    return "player";
  }
  if (line.startsWith(`${enemyName} `)) {
    return "enemy";
  }
  return null;
}

function targetForAttack(
  line: string,
  playerName: string,
  enemyName: string,
): Side | null {
  if (line.includes(` on ${playerName} for `)) {
    return "player";
  }
  if (line.includes(` on ${enemyName} for `)) {
    return "enemy";
  }
  return null;
}

function parseCombatEvents(
  lines: string[],
  playerName: string,
  enemyName: string,
): CombatEvent[] {
  const events: CombatEvent[] = [];

  for (const line of lines) {
    const speaker = sideForName(line, playerName, enemyName);
    const healMatch = line.match(/ heals for (\d+) HP/);
    if (speaker && healMatch) {
      const amount = Number(healMatch[1]);
      if (amount > 0) {
        events.push({ side: speaker, actor: speaker, kind: "heal", amount });
      }
      continue;
    }

    const damageMatch = line.match(/ for (\d+) damage\.(?: Critical hit!)?$/);
    const target = targetForAttack(line, playerName, enemyName);
    if (speaker && target && line.includes(" uses ") && damageMatch) {
      const amount = Number(damageMatch[1]);
      if (amount > 0) {
        events.push({
          side: target,
          actor: speaker,
          kind: line.includes("Critical hit!") ? "crit" : "damage",
          amount,
        });
      }
      continue;
    }

    if (speaker && line.includes(" dodges ")) {
      events.push({
        side: speaker,
        actor: otherSide(speaker),
        kind: "miss",
        amount: 0,
      });
      continue;
    }

    const tickMatch = line.match(/ takes (\d+) .*?damage/);
    if (speaker && tickMatch) {
      const amount = Number(tickMatch[1]);
      if (amount > 0) {
        events.push({
          side: speaker,
          actor: null,
          kind: "damage",
          amount,
        });
      }
    }
  }

  return events;
}

function abilityIcon(name: string) {
  switch (name) {
    case "Shield Bash":
      return Shield;
    case "Rage":
    case "Fireball":
      return Flame;
    case "Frost Bolt":
      return Snowflake;
    case "Heal":
      return HeartPulse;
    case "Backstab":
      return Crosshair;
    case "Poison Dagger":
      return Skull;
    case "Evade":
      return Wind;
    case "Slash":
      return Sword;
    default:
      return Sparkles;
  }
}

function logTone(line: string): string {
  if (line.startsWith("---")) {
    return "log-round";
  }
  if (line.includes("wins the battle") || line.includes("draw")) {
    return "log-end";
  }
  if (line.includes("heals")) {
    return "log-heal";
  }
  if (line.includes("damage")) {
    return "log-damage";
  }
  if (
    line.includes("poison") ||
    line.includes("stunned") ||
    line.includes("slowed") ||
    line.includes("rage") ||
    line.includes("evade")
  ) {
    return "log-status";
  }
  return "";
}

function FloatingNumber({
  effect,
  onDone,
}: {
  effect: FloatingEffect;
  onDone: (id: number) => void;
}) {
  const label =
    effect.kind === "heal"
      ? `+${effect.amount}`
      : effect.kind === "miss"
        ? "MISS"
        : `-${effect.amount}`;

  return (
    <motion.span
      className={`float-number float-${effect.kind}`}
      initial={{ opacity: 0, y: 22, scale: 0.55, x: "-50%" }}
      animate={{
        opacity: [0, 1, 1, 0],
        y: -82,
        scale: effect.kind === "crit" ? 1.5 : 1.06,
        x: "-50%",
      }}
      transition={{
        duration: effect.kind === "crit" ? 1.15 : 1,
        times: [0, 0.16, 0.72, 1],
        ease: "easeOut",
      }}
      onAnimationComplete={() => onDone(effect.id)}
    >
      {effect.kind === "crit" && <small>CRITICAL</small>}
      <strong>{label}</strong>
    </motion.span>
  );
}

function Combatant({
  character,
  label,
  side,
  rarity,
  active,
  controls,
  effects,
  onEffectDone,
}: {
  character: CharacterState;
  label: string;
  side: Side;
  rarity: Rarity;
  active: boolean;
  controls: CombatControls;
  effects: FloatingEffect[];
  onEffectDone: (id: number) => void;
}) {
  const hpPercent = clampPercent(character.hp, character.max_hp);
  const manaPercent = clampPercent(character.mana, character.max_mana);
  const defeated = character.hp <= 0;

  return (
    <motion.section
      className={`combatant tcg-frame combatant-${side}${
        active ? " is-active" : ""
      }${defeated ? " is-defeated" : ""}`}
      data-rarity={rarity}
      animate={controls}
      aria-label={`${label}: ${character.name}`}
    >
      <CardOrnaments />

      <header className="combatant-header">
        <div>
          <p className="eyebrow">{label}</p>
          <h2>{character.name}</h2>
        </div>
        <RarityBadge rarity={rarity} />
      </header>

      <div className="combatant-layout">
        <div className="combatant-art">
          <CharacterArt kind={character.kind} name={character.name} />
          <div className="art-badges">
            <span className="stat-badge stat-atk">
              <Sword size={12} />
              <small>ATK</small>
              <strong>{character.attack}</strong>
            </span>
            <span className="stat-badge stat-def">
              <Shield size={12} />
              <small>DEF</small>
              <strong>{character.defense}</strong>
            </span>
            <span className="stat-badge stat-hp">
              <Heart size={12} />
              <small>HP</small>
              <strong>{character.hp}</strong>
            </span>
          </div>

          <div className="float-layer" aria-hidden="true">
            <AnimatePresence>
              {effects.map((effect) => (
                <FloatingNumber
                  key={effect.id}
                  effect={effect}
                  onDone={onEffectDone}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="combatant-bars">
          <div className="bar-label">
            <span>
              <Heart size={14} />
              HP
            </span>
            <span>
              {character.hp} / {character.max_hp}
            </span>
          </div>
          <div
            className={`bar hp-bar${hpPercent <= 30 ? " is-low" : ""}`}
            role="progressbar"
            aria-label={`${character.name} HP`}
            aria-valuemin={0}
            aria-valuemax={character.max_hp}
            aria-valuenow={character.hp}
            aria-valuetext={`${character.hp} of ${character.max_hp} HP`}
          >
            <motion.span
              className="bar-fill hp"
              animate={{ width: `${hpPercent}%` }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            />
            <span className="bar-shine" aria-hidden="true" />
          </div>

          <div className="bar-label">
            <span>
              <Droplets size={14} />
              Mana
            </span>
            <span>
              {character.mana} / {character.max_mana}
            </span>
          </div>
          <div
            className="bar mana-bar"
            role="progressbar"
            aria-label={`${character.name} mana`}
            aria-valuemin={0}
            aria-valuemax={character.max_mana}
            aria-valuenow={character.mana}
            aria-valuetext={`${character.mana} of ${character.max_mana} mana`}
          >
            <motion.span
              className="bar-fill mana"
              animate={{ width: `${manaPercent}%` }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            />
            <span className="bar-shine" aria-hidden="true" />
          </div>

          {character.statuses.length > 0 && (
            <div className="status-row" aria-label="Status effects">
              {character.statuses.map((status) => (
                <span key={status.name} className="status-badge">
                  <Gem size={10} aria-hidden="true" />
                  {status.name} · {status.duration}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}

export function BattleScreen({
  battle,
  classInfo,
  busy,
  error,
  onAction,
  onDismissError,
  onFinished,
}: BattleScreenProps) {
  const { state } = battle;
  const logRef = useRef<HTMLDivElement | null>(null);
  const previousStateRef = useRef<BattleState | null>(null);
  const timersRef = useRef<number[]>([]);
  const finishedReportedRef = useRef(false);
  const playerControls = useAnimationControls();
  const enemyControls = useAnimationControls();
  const screenControls = useAnimationControls();
  const prefersReducedMotion = useReducedMotion();
  const [floatingEffects, setFloatingEffects] = useState<FloatingEffect[]>([]);
  const [animating, setAnimating] = useState(false);

  const activeSide = state.finished
    ? null
    : state.turn_order[state.turn_index];
  const isPlayerTurn = activeSide === "player" && !state.finished;
  const resolving = busy || animating;
  const actionsLocked = resolving || !isPlayerTurn || state.finished;

  const abilityInfoByName = new Map(
    (classInfo?.abilities ?? []).map((ability) => [ability.name, ability]),
  );
  const abilityNames =
    classInfo?.abilities.map((ability) => ability.name) ??
    state.player.abilities;
  const playerRarity = getClassRarity(
    classInfo?.id ?? state.player.kind,
  );
  const enemyRarity = getEnemyRarity(state.enemy.name);

  const TurnIcon = resolving
    ? Loader2
    : state.finished
      ? Trophy
      : isPlayerTurn
        ? Zap
        : Clock;
  const turnLabel = resolving
    ? "Resolving turn..."
    : state.finished
      ? "Battle over"
      : isPlayerTurn
        ? "Your turn"
        : "Enemy turn";

  const removeEffect = (id: number) => {
    setFloatingEffects((previous) =>
      previous.filter((effect) => effect.id !== id),
    );
  };

  const controlsFor = (side: Side) =>
    side === "player" ? playerControls : enemyControls;

  function runCombatEvent(event: CombatEvent) {
    const targetControls = controlsFor(event.side);

    if (event.kind === "damage" || event.kind === "crit") {
      if (event.actor && event.actor !== event.side) {
        const lunge = event.actor === "player" ? 25 : -25;
        controlsFor(event.actor).start({
          x: [0, lunge, 0],
          transition: { duration: 0.3, ease: "easeOut" },
        });
      }

      const knockback = event.side === "player" ? -10 : 10;
      targetControls.start({
        x: [0, knockback, knockback * -0.35, 0],
        scale: event.kind === "crit" ? [1, 1.07, 1] : [1, 1.02, 1],
        filter: ["brightness(1)", "brightness(1.8)", "brightness(1)"],
        transition: { duration: event.kind === "crit" ? 0.46 : 0.36 },
      });

      if (!prefersReducedMotion) {
        screenControls.start({
          x:
            event.kind === "crit"
              ? [0, -13, 11, -8, 6, -3, 0]
              : [0, -6, 5, -3, 2, 0],
          transition: { duration: event.kind === "crit" ? 0.48 : 0.36 },
        });
      }
    } else if (event.kind === "heal") {
      targetControls.start({
        scale: [1, 1.05, 1],
        filter: ["brightness(1)", "brightness(1.3)", "brightness(1)"],
        transition: { duration: 0.62, ease: "easeOut" },
      });
    } else {
      targetControls.start({
        x: [0, event.side === "player" ? -15 : 15, 0],
        opacity: [1, 0.55, 1],
        transition: { duration: 0.38 },
      });
    }

    setFloatingEffects((previous) => [
      ...previous,
      {
        ...event,
        id: ++effectSequence,
      },
    ]);
  }

  useEffect(() => {
    const previous = previousStateRef.current;
    previousStateRef.current = state;

    if (!previous || state.log.length <= previous.log.length) {
      return;
    }

    const lines = state.log.slice(previous.log.length);
    const events = parseCombatEvents(
      lines,
      state.player.name,
      state.enemy.name,
    );
    if (events.length === 0) {
      return;
    }

    setAnimating(true);
    events.forEach((event, index) => {
      const timer = window.setTimeout(
        () => runCombatEvent(event),
        140 + index * 420,
      );
      timersRef.current.push(timer);
    });

    const lastEventAt = 140 + (events.length - 1) * 420;
    const doneTimer = window.setTimeout(() => {
      setAnimating(false);
    }, lastEventAt + 1420);
    timersRef.current.push(doneTimer);
    // runCombatEvent uses stable animation controls and state setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  useEffect(() => {
    const log = logRef.current;
    if (log) {
      log.scrollTop = log.scrollHeight;
    }
  }, [state.log.length]);

  useEffect(() => {
    if (!state.finished) {
      finishedReportedRef.current = false;
      return;
    }
    if (animating || finishedReportedRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (!finishedReportedRef.current) {
        finishedReportedRef.current = true;
        onFinished(battle);
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [state.finished, animating, battle, onFinished]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return (
    <motion.main
      className="screen battle-screen"
      animate={screenControls}
      aria-labelledby="battle-title"
      aria-busy={resolving}
    >
      <header className="battle-topbar tcg-frame">
        <CardOrnaments />
        <div className="battle-title">
          <p className="eyebrow">Duel · Round {state.round}</p>
          <h1 id="battle-title">Arena Duel</h1>
        </div>

        <div className="battle-status">
          <div className="turn-order" role="group" aria-label="Turn order">
            {state.turn_order.map((side, index) => (
              <span
                key={`${side}-${index}`}
                className={`turn-chip${
                  !state.finished && index === state.turn_index ? " current" : ""
                }`}
              >
                {side === "player" ? "You" : state.enemy.name}
              </span>
            ))}
          </div>
          <span
            className={`turn-pill${
              resolving
                ? " resolving"
                : isPlayerTurn
                  ? " player-turn"
                  : state.finished
                    ? " finished"
                    : ""
            }`}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <TurnIcon
              size={17}
              className={resolving ? "spin" : undefined}
              aria-hidden="true"
            />
            {turnLabel}
          </span>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
          <button
            type="button"
            className="icon-button"
            onClick={onDismissError}
            aria-label="Dismiss error"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="battle-arena">
        <Combatant
          character={state.player}
          label="Your champion"
          side="player"
          rarity={playerRarity}
          active={activeSide === "player"}
          controls={playerControls}
          effects={floatingEffects.filter((effect) => effect.side === "player")}
          onEffectDone={removeEffect}
        />
        <div className="versus" aria-hidden="true">
          <Swords size={26} />
          <span>VS</span>
          <i />
        </div>
        <Combatant
          character={state.enemy}
          label="Enemy card"
          side="enemy"
          rarity={enemyRarity}
          active={activeSide === "enemy"}
          controls={enemyControls}
          effects={floatingEffects.filter((effect) => effect.side === "enemy")}
          onEffectDone={removeEffect}
        />
      </div>

      <div className="battle-bottom">
        <section
          className="panel skills-panel tcg-panel"
          aria-labelledby="skill-hand-title"
        >
          <CardOrnaments />
          <div className="panel-title">
            <Zap size={18} aria-hidden="true" />
            <h2 id="skill-hand-title">Skill Hand</h2>
            <span>{abilityNames.length + 1} cards</span>
          </div>

          <div className="skill-grid">
            {abilityNames.map((name) => {
              const info = abilityInfoByName.get(name);
              const manaCost = info?.mana_cost ?? 0;
              const cooldown = state.player.cooldowns[name] ?? 0;
              const needsMana = state.player.mana < manaCost;
              const disabled = actionsLocked || cooldown > 0 || needsMana;
              const Icon = abilityIcon(name);
              const rarity = getAbilityRarity(name);
              const meta =
                cooldown > 0
                  ? `CD ${cooldown}`
                  : needsMana
                    ? `Need ${manaCost} MP`
                    : manaCost > 0
                      ? `${manaCost} MP`
                      : "Free";
              const description =
                cooldown > 0
                  ? `${name} is on cooldown for ${cooldown} more turn(s)`
                  : needsMana
                    ? `${name} needs ${manaCost} mana`
                    : `Use ${name}`;

              return (
                <button
                  key={name}
                  type="button"
                  className={`skill-button${cooldown > 0 ? " on-cooldown" : ""}${
                    needsMana ? " needs-mana" : ""
                  }`}
                  data-rarity={rarity}
                  disabled={disabled}
                  onClick={() => onAction(name)}
                  title={description}
                  aria-label={description}
                >
                  <span className="skill-rarity" aria-hidden="true" />
                  <span className="skill-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="skill-name">{name}</span>
                  <span className="skill-meta">{meta}</span>
                </button>
              );
            })}

            <button
              type="button"
              className="skill-button basic-attack"
              data-rarity="common"
              disabled={actionsLocked}
              onClick={() => onAction("attack")}
              title="Basic attack (always free)"
              aria-label="Basic attack, always free"
            >
              <span className="skill-rarity" aria-hidden="true" />
              <span className="skill-icon" aria-hidden="true">
                <Sword size={20} />
              </span>
              <span className="skill-name">Attack</span>
              <span className="skill-meta">Basic · Free</span>
            </button>
          </div>

          {resolving ? (
            <p className="skills-hint">
              <Loader2 size={15} className="spin" aria-hidden="true" />
              Resolving the draw...
            </p>
          ) : !isPlayerTurn && !state.finished ? (
            <p className="skills-hint">
              <Clock size={15} aria-hidden="true" />
              Wait for your turn to play a card.
            </p>
          ) : null}
        </section>

        <section
          className="panel log-panel tcg-panel"
          aria-labelledby="combat-log-title"
        >
          <CardOrnaments />
          <div className="panel-title">
            <BookOpen size={18} aria-hidden="true" />
            <h2 id="combat-log-title">Combat Log</h2>
            <span>Round {state.round}</span>
          </div>
          <div
            className="combat-log"
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label="Combat log"
          >
            {state.log.length === 0 ? (
              <p className="log-empty">The arena is silent...</p>
            ) : (
              state.log.map((line, index) => (
                <p
                  key={`${index}-${line}`}
                  className={`log-line ${logTone(line)}`}
                >
                  {line}
                </p>
              ))
            )}
          </div>
        </section>
      </div>
    </motion.main>
  );
}
