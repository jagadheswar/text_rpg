export interface Progress {
  xp: number;
  gold: number;
  wins: number;
  battles: number;
}

export const EMPTY_PROGRESS: Progress = {
  xp: 0,
  gold: 0,
  wins: 0,
  battles: 0,
};

const STORAGE_KEY = "text-rpg-progress";

function numberOrZero(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
}

export function loadProgress(): Progress {
  if (typeof window === "undefined") {
    return EMPTY_PROGRESS;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return EMPTY_PROGRESS;
    }
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      xp: numberOrZero(parsed.xp),
      gold: numberOrZero(parsed.gold),
      wins: numberOrZero(parsed.wins),
      battles: numberOrZero(parsed.battles),
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(progress: Progress): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Progress persistence is optional; ignore quota/privacy failures.
  }
}
