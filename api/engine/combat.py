"""Damage calculation helpers."""

from __future__ import annotations

import random
from dataclasses import dataclass
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .character import Character


@dataclass(frozen=True)
class DamageResult:
    """Outcome of an attack roll before damage is applied."""

    damage: int
    critical: bool = False
    dodged: bool = False


def attack_roll(
    attacker: Character,
    defender: Character,
    *,
    power: float = 1.0,
    rng: random.Random | object = random,
    crit_bonus: float = 0.0,
    crit_multiplier: float = 1.5,
    variance: float = 0.15,
    allow_dodge: bool = True,
    allow_crit: bool = True,
) -> DamageResult:
    """Roll an attack using defense, dodge, crit, and random variance.

    Base damage is ``max(1, attack * power - defense)``. Variance is applied
    afterwards, followed by a critical multiplier when one is rolled.
    """
    if allow_dodge and rng.random() < defender.evasion_chance:
        return DamageResult(0, dodged=True)

    critical = allow_crit and rng.random() < min(
        1.0, max(0.0, attacker.crit_chance + crit_bonus)
    )

    effective_attack = max(0.0, attacker.effective_attack * power)
    effective_defense = max(0, defender.effective_defense)
    base = max(1.0, effective_attack - effective_defense)

    if variance:
        base *= 1.0 + rng.uniform(-variance, variance)
    if critical:
        base *= crit_multiplier

    return DamageResult(max(1, int(round(base))), critical=critical)
