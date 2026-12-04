export type Side = "player" | "enemy";
export type Winner = "player" | "enemy" | "draw" | null;

export interface StatusState {
  name: string;
  duration: number;
  attack_modifier: number;
  defense_modifier: number;
  speed_modifier: number;
  dodge_bonus: number;
  damage_per_turn: number;
  prevents_action: boolean;
}

export interface CharacterState {
  name: string;
  kind: string;
  max_hp: number;
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  max_mana: number;
  mana: number;
  mana_regen: number;
  crit_chance: number;
  dodge_chance: number;
  abilities: string[];
  statuses: StatusState[];
  cooldowns: Record<string, number>;
}

export interface BattleState {
  round: number;
  turn_order: Side[];
  turn_index: number;
  player: CharacterState;
  enemy: CharacterState;
  finished: boolean;
  winner: Winner;
  log: string[];
}

export interface BattleResponse {
  state: BattleState;
  log: string[];
}

export interface AbilityInfo {
  name: string;
  mana_cost: number;
  cooldown: number;
  priority: number;
  heals: boolean;
  targets_self: boolean;
}

export interface ClassInfo {
  id: string;
  name: string;
  description: string;
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  mana: number;
  mana_regen: number;
  crit_chance: number;
  dodge_chance: number;
  abilities: AbilityInfo[];
}

export interface Rewards {
  xp: number;
  gold: number;
}

export interface BattleResult {
  victory: boolean;
  rewards: Rewards;
  rounds: number;
  playerHp: number;
  playerMaxHp: number;
  enemyName: string;
  classId: string;
  className: string;
}
