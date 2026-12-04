"""Arena progression: five escalating enemies followed by a boss."""

from __future__ import annotations

import random
from dataclasses import dataclass
from typing import Iterable

from .battle import Battle
from .character import Character
from .enemies import ENEMY_ROSTER, EnemyTemplate


@dataclass(frozen=True)
class ArenaEncounter:
    """One Arena stage and the rewards for clearing it."""

    template: EnemyTemplate
    xp_reward: int
    gold_reward: int
    boss: bool = False

    def __post_init__(self) -> None:
        if self.xp_reward < 0 or self.gold_reward < 0:
            raise ValueError("arena rewards cannot be negative")

    @property
    def name(self) -> str:
        return self.template.name

    def spawn(self) -> Character:
        return self.template.spawn()


@dataclass(frozen=True)
class ArenaResult:
    """Outcome of a single Arena fight."""

    stage: int
    enemy_name: str
    victory: bool
    xp_gained: int
    gold_gained: int
    total_xp: int
    total_gold: int
    rounds: int
    boss: bool


def default_encounters() -> tuple[ArenaEncounter, ...]:
    """Return the standard five-enemy ladder plus the final boss."""
    rewards = (
        (30, 20),
        (50, 35),
        (75, 55),
        (110, 85),
        (160, 130),
        (300, 300),
    )
    return tuple(
        ArenaEncounter(
            template=template,
            xp_reward=xp,
            gold_reward=gold,
            boss=(index == len(ENEMY_ROSTER) - 1),
        )
        for index, (template, (xp, gold)) in enumerate(zip(ENEMY_ROSTER, rewards))
    )


class Arena:
    """Run a player through a sequence of fights and track rewards.

    Rewards are granted only on victory. By default the player is fully
    restored between fights; pass ``restore_between_fights=False`` for a
    gauntlet-style run.
    """

    def __init__(
        self,
        player: Character,
        encounters: Iterable[ArenaEncounter] | None = None,
        *,
        rng: random.Random | object = random,
        max_rounds: int = 100,
        restore_between_fights: bool = True,
    ) -> None:
        if not player.is_alive:
            raise ValueError("the arena player must be alive")
        if max_rounds <= 0:
            raise ValueError("max_rounds must be positive")

        self.player = player
        self.encounters = tuple(
            default_encounters() if encounters is None else encounters
        )
        if not self.encounters:
            raise ValueError("the arena needs at least one encounter")

        self.rng = rng
        self.max_rounds = max_rounds
        self.restore_between_fights = restore_between_fights

        self.stage_index = 0
        self.xp = 0
        self.gold = 0
        self.defeated = False
        self.history: list[ArenaResult] = []
        self.log: list[str] = []

    @property
    def total_stages(self) -> int:
        return len(self.encounters)

    @property
    def stage_number(self) -> int:
        return self.stage_index + 1

    @property
    def current_encounter(self) -> ArenaEncounter | None:
        if self.is_complete:
            return None
        return self.encounters[self.stage_index]

    @property
    def is_complete(self) -> bool:
        return self.stage_index >= self.total_stages

    @property
    def boss_defeated(self) -> bool:
        return any(result.victory and result.boss for result in self.history)

    def fight_next(self) -> ArenaResult:
        """Fight the next stage, award rewards on victory, and advance."""
        if self.defeated:
            raise RuntimeError("the arena run is already over")
        if self.is_complete:
            raise RuntimeError("the arena is already complete")

        encounter = self.encounters[self.stage_index]
        stage = self.stage_number
        enemy = encounter.spawn()

        self.log.append(f"Stage {stage}/{self.total_stages}: {enemy.name} enters.")
        battle = Battle(
            [self.player],
            [enemy],
            rng=self.rng,
            max_rounds=self.max_rounds,
        )
        winner = battle.run()
        victory = winner == "A"

        if victory:
            xp_gained = encounter.xp_reward
            gold_gained = encounter.gold_reward
            self.xp += xp_gained
            self.gold += gold_gained
            self.stage_index += 1
            self.log.append(
                f"{self.player.name} defeats {enemy.name} and earns "
                f"{xp_gained} XP and {gold_gained} gold."
            )
        else:
            xp_gained = 0
            gold_gained = 0
            self.defeated = True
            self.log.append(f"{self.player.name} is defeated by {enemy.name}.")

        result = ArenaResult(
            stage=stage,
            enemy_name=enemy.name,
            victory=victory,
            xp_gained=xp_gained,
            gold_gained=gold_gained,
            total_xp=self.xp,
            total_gold=self.gold,
            rounds=battle.round,
            boss=encounter.boss,
        )
        self.history.append(result)

        if victory and not self.is_complete and self.restore_between_fights:
            self.player.restore()
            self.log.append(f"{self.player.name} recovers between fights.")

        return result

    def run(self) -> list[ArenaResult]:
        """Fight until the arena is cleared or the player is defeated."""
        results: list[ArenaResult] = []
        while not self.is_complete and not self.defeated:
            results.append(self.fight_next())
        return results
