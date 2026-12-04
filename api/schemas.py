"""Pydantic models for the stateless battle API."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

Side = Literal["player", "enemy"]
Winner = Literal["player", "enemy", "draw"]


class StatusState(BaseModel):
    """Serializable status-effect data."""

    name: str = Field(min_length=1, max_length=40)
    duration: int = Field(gt=0, le=999)
    attack_modifier: int = Field(default=0, ge=-999, le=999)
    defense_modifier: int = Field(default=0, ge=-999, le=999)
    speed_modifier: int = Field(default=0, ge=-999, le=999)
    dodge_bonus: float = Field(default=0.0, ge=-1.0, le=1.0)
    damage_per_turn: int = Field(default=0, ge=0, le=999)
    prevents_action: bool = False


class CharacterState(BaseModel):
    """Complete client-owned state for one combatant."""

    name: str = Field(min_length=1, max_length=40)
    kind: str = Field(default="enemy", min_length=1, max_length=32)
    max_hp: int = Field(gt=0, le=1_000_000)
    hp: int = Field(ge=0, le=1_000_000)
    attack: int = Field(ge=0, le=1_000_000)
    defense: int = Field(ge=0, le=1_000_000)
    speed: int = Field(ge=0, le=10_000)
    max_mana: int = Field(ge=0, le=1_000_000)
    mana: int = Field(ge=0, le=1_000_000)
    mana_regen: int = Field(default=0, ge=0, le=10_000)
    crit_chance: float = Field(default=0.05, ge=0.0, le=1.0)
    dodge_chance: float = Field(default=0.03, ge=0.0, le=1.0)
    abilities: list[str] = Field(default_factory=list, max_length=20)
    statuses: list[StatusState] = Field(default_factory=list, max_length=20)
    cooldowns: dict[str, int] = Field(default_factory=dict)

    @field_validator("abilities")
    @classmethod
    def _validate_abilities(cls, values: list[str]) -> list[str]:
        cleaned: list[str] = []
        for value in values:
            name = value.strip()
            if not name:
                raise ValueError("ability names cannot be empty")
            if len(name) > 40:
                raise ValueError("ability names must be 40 characters or fewer")
            cleaned.append(name)
        return cleaned

    @field_validator("cooldowns")
    @classmethod
    def _validate_cooldowns(cls, values: dict[str, int]) -> dict[str, int]:
        for name, turns in values.items():
            if not name.strip():
                raise ValueError("cooldown names cannot be empty")
            if turns < 0:
                raise ValueError("cooldown values cannot be negative")
        return values

    @model_validator(mode="after")
    def _validate_bounds(self) -> CharacterState:
        if self.hp > self.max_hp:
            raise ValueError("hp cannot exceed max_hp")
        if self.mana > self.max_mana:
            raise ValueError("mana cannot exceed max_mana")
        return self


class BattleState(BaseModel):
    """Entire battle state. The client sends this back on every action."""

    round: int = Field(default=1, ge=1, le=100_000)
    turn_order: list[Side] = Field(min_length=2, max_length=2)
    turn_index: int = Field(default=0, ge=0)
    player: CharacterState
    enemy: CharacterState
    finished: bool = False
    winner: Winner | None = None
    log: list[str] = Field(default_factory=list, max_length=10_000)

    @model_validator(mode="after")
    def _validate_turn_state(self) -> BattleState:
        if len(set(self.turn_order)) != 2:
            raise ValueError("turn_order must contain 'player' and 'enemy'")

        if self.finished:
            if self.winner is None:
                raise ValueError("winner is required when the battle is finished")
            if self.turn_index > len(self.turn_order):
                raise ValueError("turn_index is out of range")
        else:
            if self.winner is not None:
                raise ValueError("winner must be null while the battle is active")
            if self.turn_index >= len(self.turn_order):
                raise ValueError("turn_index is out of range")
        return self


class StartBattleRequest(BaseModel):
    """Choose a class and optionally a player name."""

    class_choice: str = Field(alias="class", min_length=1, max_length=20)
    name: str = Field(default="Player", min_length=1, max_length=32)

    model_config = ConfigDict(populate_by_name=True)

    @field_validator("class_choice")
    @classmethod
    def _normalize_class(cls, value: str) -> str:
        normalized = value.strip().lower()
        if normalized not in {"warrior", "mage", "rogue"}:
            raise ValueError("class must be one of: warrior, mage, rogue")
        return normalized

    @field_validator("name")
    @classmethod
    def _normalize_name(cls, value: str) -> str:
        name = value.strip()
        if not name:
            raise ValueError("name cannot be blank")
        return name


class BattleActionRequest(BaseModel):
    """A client-owned battle state plus the player's chosen action."""

    state: BattleState
    action: str = Field(min_length=1, max_length=40)

    @field_validator("action")
    @classmethod
    def _normalize_action(cls, value: str) -> str:
        action = value.strip()
        if not action:
            raise ValueError("action cannot be blank")
        return action


class AbilityInfo(BaseModel):
    name: str
    mana_cost: int
    cooldown: int
    priority: int
    heals: bool
    targets_self: bool


class ClassInfo(BaseModel):
    id: str
    name: str
    description: str
    hp: int
    attack: int
    defense: int
    speed: int
    mana: int
    mana_regen: int
    crit_chance: float
    dodge_chance: float
    abilities: list[AbilityInfo]


class BattleResponse(BaseModel):
    state: BattleState
    log: list[str]
