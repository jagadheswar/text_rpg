export type Rarity = "common" | "rare" | "epic" | "legendary";

export const RARITY_ORDER: Rarity[] = [
  "common",
  "rare",
  "epic",
  "legendary",
];

export const RARITY_LABELS: Record<Rarity, string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};

const CLASS_RARITIES: Record<string, Rarity> = {
  warrior: "rare",
  mage: "epic",
  rogue: "legendary",
};

const ABILITY_RARITIES: Record<string, Rarity> = {
  Slash: "common",
  "Shield Bash": "rare",
  Rage: "rare",
  Fireball: "epic",
  "Frost Bolt": "rare",
  Heal: "rare",
  Backstab: "epic",
  "Poison Dagger": "rare",
  Evade: "rare",
  Attack: "common",
};

export function getClassRarity(classId: string): Rarity {
  return CLASS_RARITIES[classId.trim().toLowerCase()] ?? "common";
}

export function getAbilityRarity(abilityName: string): Rarity {
  return ABILITY_RARITIES[abilityName] ?? "common";
}

export function getEnemyRarity(enemyName: string): Rarity {
  const name = enemyName.toLowerCase();
  if (name.includes("champion")) {
    return "legendary";
  }
  if (name.includes("dark knight") || name.includes("archmage")) {
    return "epic";
  }
  if (
    name.includes("bandit") ||
    name.includes("orc") ||
    name.includes("brute")
  ) {
    return "rare";
  }
  return "common";
}
