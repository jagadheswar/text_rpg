"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Coins,
  Droplets,
  Flame,
  Gem,
  Heart,
  HeartPulse,
  Sparkles,
  Star,
  Sword,
  Swords,
  Trophy,
  X,
  Zap,
} from "lucide-react";

import { CardOrnaments, RarityBadge } from "@/components/CardFrame";
import { RARITY_ORDER } from "@/lib/rarity";

interface TutorialModalProps {
  onClose: () => void;
}

type DemoKind = "turns" | "skills" | "mana" | "status" | "duel" | "rewards";

interface TutorialStep {
  icon: typeof Sword;
  kicker: string;
  title: string;
  text: string;
  tip: string;
  visual: DemoKind;
}

const steps: TutorialStep[] = [
  {
    icon: Swords,
    kicker: "Step 1 · Turns",
    title: "Take one card action per turn",
    text: "The turn rail shows who acts next. When it highlights You, play one skill or the basic Attack. The enemy then answers automatically until the turn comes back to you.",
    tip: "Watch the turn pill: it switches between Your turn, Enemy turn, and Resolving turn.",
    visual: "turns",
  },
  {
    icon: Sparkles,
    kicker: "Step 2 · Skills",
    title: "Build your skill hand",
    text: "Every hero brings three signature skills plus a free basic Attack. Card rarity and the meta line tell you how strong a skill is, what it costs, and how long it needs to recharge.",
    tip: "A skill showing CD 2 is recharging and cannot be played for two more turns.",
    visual: "skills",
  },
  {
    icon: Droplets,
    kicker: "Step 3 · Mana",
    title: "Spend the blue mana bar",
    text: "Mana is the blue resource bar under your HP. Each skill has a mana price, and the pool refills a little at the start of each of your turns.",
    tip: "If a skill is too expensive it shows Need X MP until the bar is high enough.",
    visual: "mana",
  },
  {
    icon: Gem,
    kicker: "Step 4 · Status effects",
    title: "Read the status badges",
    text: "Poison, stun, slow, rage, and other effects appear as badges under a fighter's HP bar. The number after each badge is the number of turns it remains active.",
    tip: "Poison · 3 means poison will keep dealing damage for three turns, even on the enemy's turn.",
    visual: "status",
  },
  {
    icon: HeartPulse,
    kicker: "Step 5 · Attack or heal",
    title: "Attack the enemy, heal your hero",
    text: "The enemy card is attackable; your own card is healable. Strike with Attack or a damaging skill to lower the enemy's red bar, or play a healing skill to refill yours.",
    tip: "Attack is always free. When your HP is low, heal first and strike after the next turn.",
    visual: "duel",
  },
  {
    icon: Trophy,
    kicker: "Step 6 · Rewards",
    title: "Claim the arena rewards",
    text: "Wins award XP and gold, saved in this browser. Next Battle starts a fresh duel, Retry replays with the same hero, and Home returns to the title screen.",
    tip: "Defeats still record the battle, but only victories pay out loot.",
    visual: "rewards",
  },
];

const stepVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 42 : -42,
  }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -28 : 28,
  }),
};

function TutorialDemo({ kind }: { kind: DemoKind }) {
  if (kind === "turns") {
    return (
      <div className="tutorial-demo demo-turns" aria-hidden="true">
        <div className="demo-track">
          <span className="demo-chip">Goblin Scrapper</span>
          <span className="demo-chip demo-chip-current">You</span>
        </div>
        <span className="demo-turn-pill">
          <Zap size={14} />
          Your turn
        </span>
        <p className="demo-caption">One card action, then the enemy responds.</p>
      </div>
    );
  }

  if (kind === "skills") {
    return (
      <div className="tutorial-demo demo-skills" aria-hidden="true">
        <div className="demo-skill" data-rarity="epic">
          <span className="demo-skill-icon">
            <Flame size={17} />
          </span>
          <span className="demo-skill-text">
            <strong>Fireball</strong>
            <small>20 MP · 2 turn CD</small>
          </span>
        </div>
        <div className="demo-skill" data-rarity="rare">
          <span className="demo-skill-icon">
            <HeartPulse size={17} />
          </span>
          <span className="demo-skill-text">
            <strong>Heal</strong>
            <small>25 MP · 3 turn CD</small>
          </span>
        </div>
        <div className="demo-skill demo-skill-muted">
          <span className="demo-skill-icon">
            <Sword size={17} />
          </span>
          <span className="demo-skill-text">
            <strong>Attack</strong>
            <small>Basic · Free</small>
          </span>
        </div>
      </div>
    );
  }

  if (kind === "mana") {
    return (
      <div className="tutorial-demo demo-mana" aria-hidden="true">
        <div className="demo-statline">
          <span>
            <Droplets size={13} />
            Mana
          </span>
          <strong>70 / 100</strong>
        </div>
        <div className="demo-bar demo-bar-mana">
          <span style={{ width: "70%" }} />
        </div>
        <div className="demo-costs">
          <span>Fireball · 20</span>
          <span>Heal · 25</span>
          <span>Attack · Free</span>
        </div>
      </div>
    );
  }

  if (kind === "status") {
    return (
      <div className="tutorial-demo demo-status" aria-hidden="true">
        <div className="demo-statline">
          <span>
            <Heart size={13} />
            HP
          </span>
          <strong>124 / 160</strong>
        </div>
        <div className="demo-bar demo-bar-hp">
          <span style={{ width: "78%" }} />
        </div>
        <div className="demo-badges">
          <span>Poison · 3</span>
          <span>Stun · 1</span>
          <span>Rage · 2</span>
        </div>
      </div>
    );
  }

  if (kind === "duel") {
    return (
      <div className="tutorial-demo demo-duel" aria-hidden="true">
        <div className="demo-duel-card">
          <span className="demo-duel-label">Your hero</span>
          <HeartPulse size={22} />
          <small>Healable</small>
        </div>
        <Swords className="demo-versus" size={18} />
        <div className="demo-duel-card demo-duel-enemy">
          <span className="demo-duel-label">Enemy</span>
          <Sword size={22} />
          <small>Attackable</small>
        </div>
        <span className="demo-float demo-float-heal">+8</span>
        <span className="demo-float demo-float-damage">-12</span>
      </div>
    );
  }

  return (
    <div className="tutorial-demo demo-rewards" aria-hidden="true">
      <div className="demo-reward" data-rarity="rare">
        <Star size={18} />
        <strong>+30 XP</strong>
        <small>Level progress</small>
      </div>
      <div className="demo-reward" data-rarity="epic">
        <Coins size={18} />
        <strong>+20 Gold</strong>
        <small>Saved locally</small>
      </div>
    </div>
  );
}

export function TutorialModal({ onClose }: TutorialModalProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const current = steps[step];
  const StepIcon = current.icon;
  const isLastStep = step === steps.length - 1;

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = originalOverflow;
      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        setDirection(1);
        setStep((previous) => Math.min(previous + 1, steps.length - 1));
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setDirection(-1);
        setStep((previous) => Math.max(previous - 1, 0));
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((element) => element.offsetParent !== null);

        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (document.activeElement === dialogRef.current) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function goTo(nextStep: number) {
    setDirection(nextStep >= step ? 1 : -1);
    setStep(Math.min(Math.max(nextStep, 0), steps.length - 1));
  }

  function goBack() {
    goTo(step - 1);
  }

  function goNext() {
    goTo(step + 1);
  }

  return (
    <motion.div
      className="modal-overlay"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        ref={dialogRef}
        className="modal tutorial-modal tcg-frame"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-title"
        aria-describedby={`tutorial-step-copy-${step}`}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        initial={{ opacity: 0, y: 22, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <CardOrnaments />

        <div className="modal-header">
          <div>
            <p className="eyebrow">Field guide · foil edition</p>
            <h2 id="tutorial-title">
              <BookOpen size={22} />
              How to play
            </h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close tutorial"
          >
            <X size={20} />
          </button>
        </div>

        <div className="rarity-key" aria-label="Card rarity colors">
          {RARITY_ORDER.map((rarity) => (
            <RarityBadge key={rarity} rarity={rarity} />
          ))}
        </div>

        <div className="tutorial-progress" aria-label="Tutorial progress">
          {steps.map((entry, index) => (
            <button
              key={entry.title}
              type="button"
              className={`tutorial-dot${
                index === step ? " is-current" : ""
              }${index < step ? " is-complete" : ""}`}
              aria-label={`Go to step ${index + 1}: ${entry.title}`}
              aria-current={index === step ? "step" : undefined}
              onClick={() => goTo(index)}
            />
          ))}
        </div>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          Step {step + 1} of {steps.length}: {current.title}
        </p>

        <div className="tutorial-step-shell">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={current.title}
              className="tutorial-step"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: prefersReducedMotion ? 0 : 0.24,
                ease: "easeOut",
              }}
            >
              <div
                className="tutorial-step-copy"
                id={`tutorial-step-copy-${step}`}
              >
                <p className="tutorial-kicker">
                  <StepIcon size={14} />
                  {current.kicker}
                </p>
                <h3>{current.title}</h3>
                <p>{current.text}</p>
                <p className="tutorial-tip">
                  <Sparkles size={14} />
                  <span>{current.tip}</span>
                </p>
              </div>
              <TutorialDemo kind={current.visual} />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="tutorial-footer">
          <span className="tutorial-count" aria-hidden="true">
            Step {step + 1} of {steps.length}
          </span>
          <div className="tutorial-nav">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={goBack}
              disabled={step === 0}
            >
              <ChevronLeft size={18} />
              Back
            </button>
            {isLastStep ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={onClose}
              >
                <Swords size={18} />
                Enter the arena
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={goNext}
              >
                Next
                <ChevronRight size={18} />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
