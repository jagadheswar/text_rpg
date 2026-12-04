"""Enemy roster used by Arena mode."""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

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

if TYPE_CHECKING:
    from .abilities import Ability


@dataclass(frozen=True)
class EnemyTemplate:
    """Reusable definition that can spawn a fresh enemy for each fight."""

    name: str
    hp: int
    attack: int
    defense: int
    speed: int
    mana: int
    abilities: tuple[Ability, ...]
    mana_regen: int = 0
    crit_chance: float = 0.05
    dodge_chance: float = 0.03

    def spawn(self) -> Character:
        return Character(
            self.name,
            hp=self.hp,
            attack=self.attack,
            defense=self.defense,
            speed=self.speed,
            mana=self.mana,
            mana_regen=self.mana_regen,
            crit_chance=self.crit_chance,
            dodge_chance=self.dodge_chance,
            abilities=self.abilities,
        )


GOBLIN_SCRAPPER = EnemyTemplate(
    "Goblin Scrapper",
    hp=60,
    attack=10,
    defense=3,
    speed=12,
    mana=20,
    mana_regen=3,
    crit_chance=0.10,
    dodge_chance=0.08,
    abilities=(Slash(), PoisonDagger()),
)

BANDIT = EnemyTemplate(
    "Bandit",
    hp=90,
    attack=14,
    defense=6,
    speed=13,
    mana=30,
    mana_regen=4,
    crit_chance=0.18,
    dodge_chance=0.12,
    abilities=(Backstab(), Evade()),
)

ORC_BRUTE = EnemyTemplate(
    "Orc Brute",
    hp=130,
    attack=18,
    defense=9,
    speed=8,
    mana=30,
    mana_regen=2,
    crit_chance=0.05,
    dodge_chance=0.02,
    abilities=(Slash(), ShieldBash()),
)

DARK_KNIGHT = EnemyTemplate(
    "Dark Knight",
    hp=175,
    attack=22,
    defense=12,
    speed=9,
    mana=50,
    mana_regen=3,
    crit_chance=0.08,
    dodge_chance=0.04,
    abilities=(Slash(), ShieldBash(), Rage()),
)

ARCHMAGE = EnemyTemplate(
    "Archmage",
    hp=210,
    attack=27,
    defense=10,
    speed=12,
    mana=110,
    mana_regen=10,
    crit_chance=0.08,
    dodge_chance=0.05,
    abilities=(Fireball(), FrostBolt(), Heal()),
)

ARENA_CHAMPION = EnemyTemplate(
    "Arena Champion",
    hp=320,
    attack=34,
    defense=18,
    speed=14,
    mana=140,
    mana_regen=6,
    crit_chance=0.12,
    dodge_chance=0.08,
    abilities=(Slash(), ShieldBash(), Fireball(), Heal()),
)

# Five regular enemies followed by the final boss.
ENEMY_ROSTER = (
    GOBLIN_SCRAPPER,
    BANDIT,
    ORC_BRUTE,
    DARK_KNIGHT,
    ARCHMAGE,
    ARENA_CHAMPION,
)
