"""Stateless game service used by the FastAPI endpoints."""

from __future__ import annotations

import random
from typing import Type

from api.engine.character import Character
from api.engine.classes import Mage, Rogue, Warrior
from api.engine.enemies import GOBLIN_SCRAPPER
from api.schemas import (
    AbilityInfo,
    BattleActionRequest,
    BattleResponse,
    BattleState,
    ClassInfo,
    StartBattleRequest,
)
from api.serialization import (
    character_from_state,
    character_to_state,
    resolve_action,
)

CLASS_REGISTRY: dict[str, Type[Character]] = {
    "warrior": Warrior,
    "mage": Mage,
    "rogue": Rogue,
}

_STARTING_ENEMY = GOBLIN_SCRAPPER
_SKIP_ACTIONS = {"skip", "wait", "pass", "none"}


class BattleConflict(Exception):
    """The requested action conflicts with the current battle state."""


class BattleRuleError(ValueError):
    """The requested action is not valid for the current character."""


def class_catalog() -> list[ClassInfo]:
    """Return the classes available when starting a battle."""
    catalog: list[ClassInfo] = []
    for class_id, character_type in CLASS_REGISTRY.items():
        character = character_type()
        catalog.append(
            ClassInfo(
                id=class_id,
                name=character_type.__name__,
                description=(character_type.__doc__ or "").strip(),
                hp=character.max_hp,
                attack=character.attack,
                defense=character.defense,
                speed=character.speed,
                mana=character.max_mana,
                mana_regen=character.mana_regen,
                crit_chance=character.crit_chance,
                dodge_chance=character.dodge_chance,
                abilities=[
                    AbilityInfo(
                        name=ability.name,
                        mana_cost=ability.mana_cost,
                        cooldown=ability.cooldown,
                        priority=ability.priority,
                        heals=ability.heals,
                        targets_self=ability.targets_self,
                    )
                    for ability in character.abilities
                ],
            )
        )
    return catalog


def start_battle(request: StartBattleRequest) -> BattleResponse:
    """Build a fresh battle from a class choice. No server state is retained."""
    character_type = CLASS_REGISTRY[request.class_choice]
    player = character_type(request.name)
    enemy = _STARTING_ENEMY.spawn()

    state = BattleState(
        round=1,
        turn_order=["player", "enemy"],
        turn_index=0,
        player=character_to_state(player, request.class_choice),
        enemy=character_to_state(enemy, "enemy"),
        finished=False,
        winner=None,
        log=[],
    )

    events: list[str] = []
    rng = random.Random()
    _record(
        state,
        events,
        f"Battle started: {player.name} the {request.class_choice.title()} "
        f"vs {enemy.name}.",
    )
    _begin_round(state, player, enemy, events, initial=True)
    _advance_to_player(state, player, enemy, events, rng)
    _sync_state(state, player, enemy)

    return BattleResponse(state=state, log=events)


def apply_battle_action(request: BattleActionRequest) -> BattleResponse:
    """Apply one player action, auto-run enemy turns, and return new state."""
    state = request.state.model_copy(deep=True)

    if state.finished:
        raise BattleConflict("the battle is already finished")
    if (
        state.turn_index >= len(state.turn_order)
        or state.turn_order[state.turn_index] != "player"
    ):
        raise BattleConflict("it is not the player's turn")

    player = character_from_state(state.player)
    enemy = character_from_state(state.enemy)
    if not player.is_alive or not enemy.is_alive:
        raise BattleConflict("the battle is already finished")

    action = request.action.strip()
    skip = action.lower() in _SKIP_ACTIONS
    ability = None if skip else resolve_action(player, action)

    events: list[str] = []
    rng = random.Random()
    _process_turn(
        state,
        "player",
        player,
        enemy,
        events,
        rng,
        ability=ability,
        skip=skip,
    )
    _advance_to_player(state, player, enemy, events, rng)
    _sync_state(state, player, enemy)

    return BattleResponse(state=state, log=events)


def _sync_state(
    state: BattleState,
    player: Character,
    enemy: Character,
) -> None:
    state.player = character_to_state(player, state.player.kind)
    state.enemy = character_to_state(enemy, state.enemy.kind)


def _record(state: BattleState, events: list[str], message: str) -> None:
    state.log.append(message)
    events.append(message)


def _begin_round(
    state: BattleState,
    player: Character,
    enemy: Character,
    events: list[str],
    *,
    initial: bool = False,
) -> None:
    if not initial:
        state.round += 1

    sides = [("player", player), ("enemy", enemy)]
    sides.sort(
        key=lambda item: (
            -item[1].effective_speed,
            0 if item[0] == "player" else 1,
        )
    )
    state.turn_order = [side for side, _ in sides]
    state.turn_index = 0
    _record(state, events, f"--- Round {state.round} ---")


def _advance_to_player(
    state: BattleState,
    player: Character,
    enemy: Character,
    events: list[str],
    rng: random.Random,
) -> None:
    """Run AI turns until it is the player's turn or the battle ends."""
    while not state.finished:
        if state.turn_index >= len(state.turn_order):
            _begin_round(state, player, enemy, events)
            continue

        if state.turn_order[state.turn_index] == "player":
            return

        _process_turn(state, "enemy", player, enemy, events, rng)


def _process_turn(
    state: BattleState,
    side: str,
    player: Character,
    enemy: Character,
    events: list[str],
    rng: random.Random,
    *,
    ability=None,
    skip: bool = False,
) -> None:
    actor = player if side == "player" else enemy
    target = enemy if side == "player" else player

    log_start = len(actor.action_log)
    actor.start_turn()
    for message in actor.action_log[log_start:]:
        _record(state, events, message)

    if actor.is_stunned:
        message = f"{actor.name} is stunned and skips their turn."
        actor.log(message)
        _record(state, events, message)
    elif skip:
        _record(state, events, f"{actor.name} waits.")
    else:
        chosen = ability if ability is not None else actor.choose_ability(target)
        if not chosen.is_available(actor):
            raise BattleRuleError(
                f"{chosen.name} is not available for {actor.name}"
            )

        chosen_target = actor if chosen.targets_self else target
        for message in actor.use_ability(chosen, chosen_target, rng):
            _record(state, events, message)

    if not _check_battle_over(state, player, enemy, events):
        for message in actor.end_turn():
            _record(state, events, message)
        _check_battle_over(state, player, enemy, events)

    state.turn_index += 1


def _check_battle_over(
    state: BattleState,
    player: Character,
    enemy: Character,
    events: list[str],
) -> bool:
    if state.finished:
        return True
    if player.is_alive and enemy.is_alive:
        return False

    if not player.is_alive and not enemy.is_alive:
        state.winner = "draw"
        message = "The battle ends in a draw."
    elif not enemy.is_alive:
        state.winner = "player"
        message = f"{player.name} wins the battle!"
    else:
        state.winner = "enemy"
        message = f"{enemy.name} wins the battle!"

    state.finished = True
    _record(state, events, message)
    return True
