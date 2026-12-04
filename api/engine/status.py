"""Status effects that tick at the end of a character's turn."""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .character import Character


@dataclass
class StatusEffect:
    """A timed effect that can modify stats, deal damage, or skip a turn."""

    name: str
    duration: int
    attack_modifier: int = 0
    defense_modifier: int = 0
    speed_modifier: int = 0
    dodge_bonus: float = 0.0
    damage_per_turn: int = 0
    prevents_action: bool = False

    def __post_init__(self) -> None:
        if self.duration <= 0:
            raise ValueError("status duration must be positive")
        if self.damage_per_turn < 0:
            raise ValueError("damage_per_turn cannot be negative")

    @property
    def expired(self) -> bool:
        return self.duration <= 0

    def tick(self, target: Character) -> list[str]:
        """Apply one turn of this effect and reduce its remaining duration."""
        messages: list[str] = []

        if self.damage_per_turn and target.is_alive:
            dealt = target.take_damage(self.damage_per_turn, source=self.name)
            messages.append(
                f"{target.name} takes {dealt} {self.name} damage "
                f"({target.hp}/{target.max_hp} HP)."
            )
            if not target.is_alive:
                messages.append(f"{target.name} has been defeated by {self.name}.")

        self.duration -= 1
        if self.expired:
            messages.append(f"{self.name} wears off on {target.name}.")

        return messages


def stun(turns: int = 1) -> StatusEffect:
    """Skip the target's next action."""
    return StatusEffect("Stun", turns, prevents_action=True)


def poison(damage: int = 6, turns: int = 3) -> StatusEffect:
    """Deal fixed damage at the end of each of the target's turns."""
    return StatusEffect("Poison", turns, damage_per_turn=damage)


def rage(attack_bonus: int = 6, defense_bonus: int = 2, turns: int = 3) -> StatusEffect:
    """Increase the target's attack and defense."""
    return StatusEffect(
        "Rage",
        turns,
        attack_modifier=attack_bonus,
        defense_modifier=defense_bonus,
    )


def slow(speed_reduction: int = 5, turns: int = 2) -> StatusEffect:
    """Reduce the target's speed for turn order."""
    return StatusEffect("Slow", turns, speed_modifier=-speed_reduction)


def evade(dodge_bonus: float = 0.35, turns: int = 2) -> StatusEffect:
    """Increase the target's chance to dodge attacks."""
    return StatusEffect("Evade", turns, dodge_bonus=dodge_bonus)
