"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

export type SoundKind =
  | "click"
  | "start"
  | "hit"
  | "heal"
  | "victory"
  | "defeat"
  | "error";

const SOUND_CONFIG: Record<
  SoundKind,
  {
    frequency: number;
    slideTo?: number;
    duration: number;
    type: OscillatorType;
    gain: number;
  }
> = {
  click: { frequency: 520, duration: 0.06, type: "sine", gain: 0.035 },
  start: {
    frequency: 260,
    slideTo: 520,
    duration: 0.22,
    type: "triangle",
    gain: 0.05,
  },
  hit: {
    frequency: 150,
    slideTo: 80,
    duration: 0.12,
    type: "square",
    gain: 0.04,
  },
  heal: {
    frequency: 440,
    slideTo: 660,
    duration: 0.2,
    type: "sine",
    gain: 0.04,
  },
  victory: {
    frequency: 520,
    slideTo: 1040,
    duration: 0.45,
    type: "triangle",
    gain: 0.06,
  },
  defeat: {
    frequency: 220,
    slideTo: 80,
    duration: 0.5,
    type: "sawtooth",
    gain: 0.04,
  },
  error: {
    frequency: 180,
    duration: 0.16,
    type: "square",
    gain: 0.03,
  },
};

const SOUND_KEY = "text-rpg-sound";

let soundSnapshot: boolean | null = null;
const soundListeners = new Set<() => void>();

function getSoundSnapshot(): boolean {
  if (soundSnapshot === null) {
    try {
      soundSnapshot = window.localStorage.getItem(SOUND_KEY) !== "false";
    } catch {
      soundSnapshot = true;
    }
  }
  return soundSnapshot;
}

function getServerSoundSnapshot(): boolean {
  return true;
}

function subscribeToSound(listener: () => void): () => void {
  soundListeners.add(listener);
  return () => {
    soundListeners.delete(listener);
  };
}

export function useSound() {
  const soundEnabled = useSyncExternalStore(
    subscribeToSound,
    getSoundSnapshot,
    getServerSoundSnapshot,
  );
  const contextRef = useRef<AudioContext | null>(null);

  const play = useCallback(
    (kind: SoundKind) => {
      if (!soundEnabled || typeof window === "undefined") {
        return;
      }

      try {
        let context = contextRef.current;
        if (!context) {
          const AudioContextConstructor =
            window.AudioContext ??
            (
              window as unknown as {
                webkitAudioContext?: typeof AudioContext;
              }
            ).webkitAudioContext;
          if (!AudioContextConstructor) {
            return;
          }
          context = new AudioContextConstructor();
          contextRef.current = context;
        }

        if (context.state === "suspended") {
          void context.resume();
        }

        const config = SOUND_CONFIG[kind];
        const now = context.currentTime;
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = config.type;
        oscillator.frequency.setValueAtTime(config.frequency, now);
        if (config.slideTo) {
          oscillator.frequency.exponentialRampToValueAtTime(
            config.slideTo,
            now + config.duration,
          );
        }

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(
          config.gain,
          now + 0.012,
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          now + config.duration,
        );

        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(now);
        oscillator.stop(now + config.duration + 0.02);
      } catch {
        // Audio is a progressive enhancement; never break the game for it.
      }
    },
    [soundEnabled],
  );

  const toggleSound = useCallback(() => {
    const next = !getSoundSnapshot();
    soundSnapshot = next;
    try {
      window.localStorage.setItem(SOUND_KEY, String(next));
    } catch {
      // Ignore storage failures.
    }
    soundListeners.forEach((listener) => listener());
  }, []);

  useEffect(() => {
    return () => {
      if (contextRef.current) {
        void contextRef.current.close();
        contextRef.current = null;
      }
    };
  }, []);

  return { soundEnabled, toggleSound, play };
}
