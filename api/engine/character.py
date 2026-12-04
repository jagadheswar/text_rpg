"""Base character implementation for the text RPG engine."""

from __future__ import annotations

import random
from typing import Iterable

from .abilities import Ability, Strike
from .ai import EnemyAI
from .interfaces import Attackable, Healable
from .status import StatusEffect


class Character(Attackable, Healable):
    """A combatant with stats, mana, cooldowns, and status effects."""

    def __init__(
        self,
        name: str,
        hp: int,
        attack: int,
        defense: int,
        speed: int,
        mana: int = 0,
        *,
        mana_regen: int = 0,
        crit_chance: float = 0.05,
        dodge_chance: float = 0.03,
        abilities: Iterable[Ability] | None = None,
    ) -> None:
        if hp <= 0:
            raise ValueError("hp must be positive")
        if attack < 0 or defense < 0 or speed < 0 or mana < 0:
            raise ValueError("stats and mana cannot be negative")
        if not 0.0 <= crit_chance <= 1.0:
            raise ValueError("crit_chance must be between 0 and 1")
        if not 0.0 <= dodge_chance <= 1.0:
            raise ValueError("dodge_chance must be between 0 and 1")

        self.name = name
        self._max_hp = int(hp)
        self._hp = int(hp)
        self.attack = int(attack)
        self._defense = int(defense)
        self.speed = int(speed)
        self.max_mana = int(mana)
        self.mana = int(mana)
        self.mana_regen = int(mana_regen)
        self.crit_chance = float(crit_chance)
        self.dodge_chance = float(dodge_chance)

        self.status_effects: list[StatusEffect] = []
        self.action_log: list[str] = []
        self.cooldowns: dict[str, int] = {}
        self.abilities: list[Ability] = list(abilities or [])
        self.basic_attack = Strike()
        self.ai = EnemyAI()

    # ------------------------------------------------------------------
    # Attackable / Healable
    # ------------------------------------------------------------------
    @property
    def max_hp(self) -> int:
        return self._max_hp

    @property
    def hp(self) -> int:
        return self._hp

    @property
    def defense(self) -> int:
        return self._defense

    @property
    def is_alive(self) -> bool:
        return self._hp > 0

    def take_damage(self, amount: int, source: str | None = None) -> int:
        if amount < 0:
            raise ValueError("damage cannot be negative")
        if not self.is_alive:
            return 0

        dealt = min(self._hp, int(amount))
        self._hp -= dealt
        suffix = f" from {source}" if source else ""
        self.log(
            f"{self.name} takes {dealt} damage{suffix} "
            f"({self._hp}/{self.max_hp} HP)."
        )
        if not self.is_alive:
            self.log(f"{self.name} has been defeated.")
        return dealt

    def heal(self, amount: int) -> int:
        if amount < 0:
            raise ValueError("healing cannot be negative")
        if not self.is_alive:
            raise ValueError("cannot heal a defeated character")

        healed = min(self.max_hp - self._hp, int(amount))
        self._hp += healed
        if healed:
            self.log(
                f"{self.name} heals for {healed} HP "
                f"({self._hp}/{self.max_hp} HP)."
            )
        return healed

    def set_hp(self, hp: int) -> None:
        """Set current HP without logging, used to restore serialized state."""
        if not 0 <= hp <= self.max_hp:
            raise ValueError(f"hp must be between 0 and {self.max_hp}")
        self._hp = int(hp)

    # ------------------------------------------------------------------
    # Derived stats
    # ------------------------------------------------------------------
    @property
    def effective_attack(self) -> int:
        return max(
            0,
            self.attack
            + sum(effect.attack_modifier for effect in self.status_effects),
        )

    @property
    def effective_defense(self) -> int:
        return max(
            0,
            self._defense
            + sum(effect.defense_modifier for effect in self.status_effects),
        )

    @property
    def effective_speed(self) -> int:
        return max(
            0,
            self.speed
            + sum(effect.speed_modifier for effect in self.status_effects),
        )

    @property
    def evasion_chance(self) -> float:
        bonus = sum(effect.dodge_bonus for effect in self.status_effects)
        return min(0.75, max(0.0, self.dodge_chance + bonus))

    @property
    def is_stunned(self) -> bool:
        return any(effect.prevents_action for effect in self.status_effects)

    def ready(self, ability_name: str) -> bool:
        return self.cooldowns.get(ability_name, 0) <= 0

    # ------------------------------------------------------------------
    # Status effects and turn lifecycle
    # ------------------------------------------------------------------
    def add_status(self, effect: StatusEffect) -> None:
        for index, existing in enumerate(self.status_effects):
            if existing.name == effect.name:
                self.status_effects[index] = effect
                self.log(f"{self.name} is affected by {effect.name} (refreshed).")
                return

        self.status_effects.append(effect)
        self.log(f"{self.name} is affected by {effect.name}.")

    def tick_statuses(self) -> list[str]:
        messages: list[str] = []
        remaining: list[StatusEffect] = []

        for effect in self.status_effects:
            messages.extend(effect.tick(self))
            if not effect.expired:
                remaining.append(effect)

        self.status_effects = remaining
        for message in messages:
            self.log(message)
        return messages

    def start_turn(self) -> None:
        """Reduce cooldowns and regenerate mana at the start of a turn."""
        for ability_name in list(self.cooldowns):
            self.cooldowns[ability_name] -= 1
            if self.cooldowns[ability_name] <= 0:
                del self.cooldowns[ability_name]

        if self.mana_regen and self.is_alive:
            restored = min(self.max_mana - self.mana, self.mana_regen)
            if restored:
                self.mana += restored
                self.log(f"{self.name} regenerates {restored} mana.")

    def end_turn(self) -> list[str]:
        """Tick status effects at the end of a turn."""
        return self.tick_statuses()

    # ------------------------------------------------------------------
    # Actions
    # ------------------------------------------------------------------
    def use_ability(
        self,
        ability: Ability,
        target: Character | None = None,
        rng: random.Random | object = random,
    ) -> list[str]:
        if not self.is_alive:
            raise RuntimeError(f"{self.name} cannot act while defeated")
        if not ability.is_available(self):
            raise RuntimeError(f"{ability.name} is not available for {self.name}")

        target = target or self
        if target is not self and not target.is_alive:
            raise RuntimeError(f"{ability.name} cannot target a defeated character")

        self.mana -= ability.mana_cost
        if ability.cooldown:
            self.cooldowns[ability.name] = ability.cooldown

        messages = ability.use(self, target, rng)
        for message in messages:
            self.log(message)
        return messages

    def choose_ability(self, target: Character) -> Ability:
        """Pick an action using this character's AI policy."""
        return self.ai.choose_ability(self, target)

    def restore(self) -> None:
        """Fully restore HP and mana, and clear cooldowns and statuses."""
        if not self.is_alive:
            raise ValueError("cannot restore a defeated character")
        self._hp = self.max_hp
        self.mana = self.max_mana
        self.cooldowns.clear()
        self.status_effects.clear()
        self.log(f"{self.name} is fully restored.")

    def log(self, message: str) -> None:
        self.action_log.append(message)

    def __repr__(self) -> str:
        return (
            f"{type(self).__name__}(name={self.name!r}, "
            f"hp={self.hp}/{self.max_hp}, mana={self.mana}/{self.max_mana})"
        )
