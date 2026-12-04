"""Enemy decision-making policy."""

from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .abilities import Ability
    from .character import Character


class EnemyAI:
    """Simple enemy policy: heal when low, otherwise use the best skill.

    A heal is only considered while HP is strictly below ``heal_threshold``.
    Skills must be affordable and off cooldown. When no skill can be used the
    character falls back to their basic attack.
    """

    def __init__(self, heal_threshold: float = 0.30) -> None:
        if not 0.0 <= heal_threshold <= 1.0:
            raise ValueError("heal_threshold must be between 0 and 1")
        self.heal_threshold = float(heal_threshold)

    def choose_ability(self, actor: Character, target: Character) -> Ability:
        """Pick the ability the actor should use this turn."""
        usable = [ability for ability in actor.abilities if ability.is_available(actor)]

        if actor.hp < actor.max_hp * self.heal_threshold:
            heals = [ability for ability in usable if ability.heals]
            if heals:
                return max(heals, key=lambda ability: ability.priority)

        skills = [ability for ability in usable if not ability.heals]
        if skills:
            return max(skills, key=lambda ability: ability.priority)

        return actor.basic_attack
