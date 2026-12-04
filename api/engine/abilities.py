"""Abilities used by the character classes."""

from __future__ import annotations

import random
from abc import ABC, abstractmethod
from typing import TYPE_CHECKING

from .combat import DamageResult, attack_roll
from .status import evade, poison, rage, slow, stun

if TYPE_CHECKING:
    from .character import Character


def _apply_attack(
    actor: Character,
    target: Character,
    ability_name: str,
    result: DamageResult,
) -> list[str]:
    """Apply a DamageResult to a target and build readable log messages."""
    if result.dodged:
        return [f"{target.name} dodges {actor.name}'s {ability_name}."]

    dealt = target.take_damage(result.damage, source=actor.name)
    critical = " Critical hit!" if result.critical else ""
    messages = [
        f"{actor.name} uses {ability_name} on {target.name} "
        f"for {dealt} damage.{critical}"
    ]
    if not target.is_alive:
        messages.append(f"{target.name} is defeated.")
    return messages


class Ability(ABC):
    """An action a character can take on their turn."""

    name = "Ability"
    mana_cost = 0
    cooldown = 0
    priority = 0
    heals = False
    targets_self = False

    def is_available(self, actor: Character) -> bool:
        return (
            actor.is_alive
            and actor.mana >= self.mana_cost
            and actor.ready(self.name)
        )

    @abstractmethod
    def use(
        self,
        actor: Character,
        target: Character,
        rng: random.Random | object = random,
    ) -> list[str]:
        """Resolve the ability and return log messages."""


class Strike(Ability):
    """Free fallback attack available to every character."""

    name = "Strike"
    priority = -10

    def use(self, actor, target, rng=random) -> list[str]:
        result = attack_roll(actor, target, rng=rng)
        return _apply_attack(actor, target, self.name, result)


class Slash(Ability):
    name = "Slash"

    def use(self, actor, target, rng=random) -> list[str]:
        result = attack_roll(actor, target, power=1.0, rng=rng)
        return _apply_attack(actor, target, self.name, result)


class ShieldBash(Ability):
    name = "Shield Bash"
    mana_cost = 10
    cooldown = 3
    priority = 30
    stun_chance = 0.4

    def use(self, actor, target, rng=random) -> list[str]:
        result = attack_roll(actor, target, power=0.9, rng=rng)
        messages = _apply_attack(actor, target, self.name, result)

        if not result.dodged and target.is_alive and rng.random() < self.stun_chance:
            target.add_status(stun())
            messages.append(f"{target.name} is stunned!")

        return messages


class Rage(Ability):
    name = "Rage"
    mana_cost = 15
    cooldown = 5
    priority = 25
    targets_self = True

    def use(self, actor, target, rng=random) -> list[str]:
        actor.add_status(rage())
        return [f"{actor.name} enters a rage, gaining attack and defense."]


class Fireball(Ability):
    name = "Fireball"
    mana_cost = 20
    cooldown = 2
    priority = 40

    def use(self, actor, target, rng=random) -> list[str]:
        result = attack_roll(actor, target, power=1.6, rng=rng)
        return _apply_attack(actor, target, self.name, result)


class FrostBolt(Ability):
    name = "Frost Bolt"
    mana_cost = 15
    cooldown = 2
    priority = 30

    def use(self, actor, target, rng=random) -> list[str]:
        result = attack_roll(actor, target, power=1.0, rng=rng)
        messages = _apply_attack(actor, target, self.name, result)

        if not result.dodged and target.is_alive:
            target.add_status(slow())
            messages.append(f"{target.name} is slowed!")

        return messages


class Heal(Ability):
    name = "Heal"
    mana_cost = 25
    cooldown = 3
    priority = 60
    heals = True
    targets_self = True
    amount = 35

    def use(self, actor, target, rng=random) -> list[str]:
        healed = actor.heal(self.amount)
        return [f"{actor.name} heals for {healed} HP ({actor.hp}/{actor.max_hp})."]


class Backstab(Ability):
    name = "Backstab"
    mana_cost = 10
    cooldown = 2
    priority = 40

    def use(self, actor, target, rng=random) -> list[str]:
        result = attack_roll(
            actor,
            target,
            power=1.6,
            rng=rng,
            crit_bonus=0.35,
        )
        return _apply_attack(actor, target, self.name, result)


class PoisonDagger(Ability):
    name = "Poison Dagger"
    mana_cost = 12
    cooldown = 3
    priority = 50

    def use(self, actor, target, rng=random) -> list[str]:
        result = attack_roll(actor, target, power=0.8, rng=rng)
        messages = _apply_attack(actor, target, self.name, result)

        if not result.dodged and target.is_alive:
            target.add_status(poison())
            messages.append(f"{target.name} is poisoned!")

        return messages


class Evade(Ability):
    name = "Evade"
    mana_cost = 12
    cooldown = 4
    priority = 20
    targets_self = True

    def use(self, actor, target, rng=random) -> list[str]:
        actor.add_status(evade())
        return [f"{actor.name} prepares to evade attacks."]
