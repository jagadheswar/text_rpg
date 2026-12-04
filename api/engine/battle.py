"""Turn-based battle loop.

Turn order is recalculated each round from effective speed. Ties are broken
with a random roll, so equal-speed characters do not always act in the same
order.
"""

from __future__ import annotations

import random
from typing import Iterable

from .character import Character


class Battle:
    """A fight between two teams of characters."""

    def __init__(
        self,
        team_a: Iterable[Character],
        team_b: Iterable[Character],
        *,
        rng: random.Random | object = random,
        max_rounds: int = 100,
    ) -> None:
        self.team_a = list(team_a)
        self.team_b = list(team_b)
        if not self.team_a or not self.team_b:
            raise ValueError("both teams need at least one character")
        if max_rounds <= 0:
            raise ValueError("max_rounds must be positive")

        self.rng = rng
        self.max_rounds = max_rounds
        self.round = 0
        self.log: list[str] = []

    @property
    def combatants(self) -> list[Character]:
        return self.team_a + self.team_b

    @property
    def is_over(self) -> bool:
        return not self._living(self.team_a) or not self._living(self.team_b)

    @property
    def winner(self) -> str | None:
        living_a = self._living(self.team_a)
        living_b = self._living(self.team_b)
        if not living_a and not living_b:
            return "draw"
        if not living_a:
            return "B"
        if not living_b:
            return "A"
        return None

    @staticmethod
    def _living(team: list[Character]) -> list[Character]:
        return [character for character in team if character.is_alive]

    def turn_order(self) -> list[Character]:
        living = self._living(self.team_a) + self._living(self.team_b)
        return sorted(
            living,
            key=lambda character: (
                -character.effective_speed,
                self.rng.random(),
            ),
        )

    def run(self) -> str | None:
        """Run rounds until one team is defeated or max_rounds is reached."""
        while not self.is_over and self.round < self.max_rounds:
            self.round += 1
            self.log.append(f"--- Round {self.round} ---")

            for actor in self.turn_order():
                if not actor.is_alive:
                    continue
                self.take_turn(actor)
                if self.is_over:
                    break

        if not self.is_over and self.round >= self.max_rounds:
            self.log.append("The battle ends in a draw after reaching the round limit.")

        return self.winner

    def take_turn(self, actor: Character) -> None:
        actor.start_turn()

        if actor.is_stunned:
            message = f"{actor.name} is stunned and skips their turn."
            actor.log(message)
            self.log.append(message)
        else:
            enemy = self.choose_target(actor)
            ability = actor.choose_ability(enemy)
            target = actor if ability.targets_self else enemy
            self.log.extend(actor.use_ability(ability, target, self.rng))

        if not self.is_over:
            self.log.extend(actor.end_turn())

    def choose_target(self, actor: Character) -> Character:
        enemies = (
            self._living(self.team_b)
            if actor in self.team_a
            else self._living(self.team_a)
        )
        if not enemies:
            raise RuntimeError("no living enemies remain")
        return min(enemies, key=lambda character: character.hp)
