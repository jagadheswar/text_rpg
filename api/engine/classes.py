"""Concrete character classes."""

from __future__ import annotations

from .abilities import (
    Backstab,
    Evade,
    Fireball,
    FrostBolt,
    Heal,
    PoisonDagger,
    Rage,
    ShieldBash,
    Slash,
)
from .character import Character


class Warrior(Character):
    """High health and defense; stuns and buffs through sheer force."""

    def __init__(self, name: str = "Warrior") -> None:
        super().__init__(
            name,
            hp=160,
            attack=18,
            defense=14,
            speed=8,
            mana=30,
            mana_regen=2,
            crit_chance=0.05,
            dodge_chance=0.03,
        )
        self.abilities = [Slash(), ShieldBash(), Rage()]


class Mage(Character):
    """Fragile spellcaster with strong magic and a mana-hungry heal."""

    def __init__(self, name: str = "Mage") -> None:
        super().__init__(
            name,
            hp=85,
            attack=22,
            defense=5,
            speed=10,
            mana=100,
            mana_regen=8,
            crit_chance=0.08,
            dodge_chance=0.05,
        )
        self.abilities = [Fireball(), FrostBolt(), Heal()]


class Rogue(Character):
    """Fast, critical-hit focused fighter with poison and evasion."""

    def __init__(self, name: str = "Rogue") -> None:
        super().__init__(
            name,
            hp=100,
            attack=19,
            defense=7,
            speed=16,
            mana=40,
            mana_regen=4,
            crit_chance=0.30,
            dodge_chance=0.12,
        )
        self.abilities = [Backstab(), PoisonDagger(), Evade()]
