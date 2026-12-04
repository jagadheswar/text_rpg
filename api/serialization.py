"""Convert between engine characters and plain JSON state."""

from __future__ import annotations

from api.engine.abilities import (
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
from api.engine.character import Character
from api.engine.status import StatusEffect
from api.schemas import CharacterState, StatusState

_ABILITY_TYPES: dict[str, type[Ability]] = {
    ability_type.name: ability_type
    for ability_type in (
        Strike,
        Slash,
        ShieldBash,
        Rage,
        Fireball,
        FrostBolt,
        Heal,
        Backstab,
        PoisonDagger,
        Evade,
    )
}

_NORMALIZED_ABILITY_NAMES = {
    name.strip().lower(): name for name in _ABILITY_TYPES
}


def make_ability(name: str) -> Ability:
    """Create a fresh ability instance from its serialized name."""
    ability_type = _ABILITY_TYPES.get(name)
    if ability_type is None:
        canonical = _NORMALIZED_ABILITY_NAMES.get(name.strip().lower())
        if canonical is None:
            raise ValueError(f"unknown ability: {name!r}")
        ability_type = _ABILITY_TYPES[canonical]
    return ability_type()


def resolve_action(character: Character, action: str) -> Ability:
    """Resolve a client action name to one of the character's abilities."""
    normalized = " ".join(
        action.strip().lower().replace("_", " ").replace("-", " ").split()
    )
    if normalized in {"attack", "basic", "basic attack", "strike"}:
        return character.basic_attack

    compact = normalized.replace(" ", "")
    for ability in character.abilities:
        if ability.name.lower().replace(" ", "") == compact:
            return ability

    raise ValueError(f"action {action!r} is not available to {character.name}")


def character_to_state(character: Character, kind: str) -> CharacterState:
    """Serialize a character into JSON-friendly state."""
    return CharacterState(
        name=character.name,
        kind=kind,
        max_hp=character.max_hp,
        hp=character.hp,
        attack=character.attack,
        defense=character.defense,
        speed=character.speed,
        max_mana=character.max_mana,
        mana=character.mana,
        mana_regen=character.mana_regen,
        crit_chance=character.crit_chance,
        dodge_chance=character.dodge_chance,
        abilities=[ability.name for ability in character.abilities],
        statuses=[
            StatusState(
                name=status.name,
                duration=status.duration,
                attack_modifier=status.attack_modifier,
                defense_modifier=status.defense_modifier,
                speed_modifier=status.speed_modifier,
                dodge_bonus=status.dodge_bonus,
                damage_per_turn=status.damage_per_turn,
                prevents_action=status.prevents_action,
            )
            for status in character.status_effects
        ],
        cooldowns=dict(character.cooldowns),
    )


def character_from_state(state: CharacterState) -> Character:
    """Rebuild a live engine character from client-supplied state."""
    character = Character(
        state.name,
        hp=state.max_hp,
        attack=state.attack,
        defense=state.defense,
        speed=state.speed,
        mana=state.max_mana,
        mana_regen=state.mana_regen,
        crit_chance=state.crit_chance,
        dodge_chance=state.dodge_chance,
        abilities=[make_ability(name) for name in state.abilities],
    )
    character.set_hp(state.hp)
    character.mana = state.mana
    character.cooldowns = dict(state.cooldowns)
    character.status_effects = [
        StatusEffect(**status.model_dump()) for status in state.statuses
    ]
    character.action_log = []
    return character
