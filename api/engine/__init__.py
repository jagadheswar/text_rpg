"""Text RPG combat engine (pure Python, no web layer)."""

from .abilities import (
    Ability,
    Backstab,
    Evade,
    Fireball,
    FrostBolt,
    Heal,
    PoisonDagger,
    Rage,
    ShieldBash,
    Slash,
    Strike,
)
from .ai import EnemyAI
from .arena import (
    Arena,
    ArenaEncounter,
    ArenaResult,
    default_encounters,
)
from .battle import Battle
from .character import Character
from .classes import Mage, Rogue, Warrior
from .combat import DamageResult, attack_roll
from .enemies import ENEMY_ROSTER, EnemyTemplate
from .interfaces import Attackable, Healable
from .status import (
    StatusEffect,
    evade,
    poison,
    rage,
    slow,
    stun,
)

__all__ = [
    "Ability",
    "Arena",
    "ArenaEncounter",
    "ArenaResult",
    "Attackable",
    "Backstab",
    "Battle",
    "Character",
    "DamageResult",
    "ENEMY_ROSTER",
    "EnemyAI",
    "EnemyTemplate",
    "Evade",
    "Fireball",
    "FrostBolt",
    "Heal",
    "Healable",
    "Mage",
    "PoisonDagger",
    "Rage",
    "Rogue",
    "ShieldBash",
    "Slash",
    "StatusEffect",
    "Strike",
    "Warrior",
    "attack_roll",
    "default_encounters",
    "evade",
    "poison",
    "rage",
    "slow",
    "stun",
]
