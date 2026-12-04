"""Tests for enemy AI decisions and Arena progression."""

import random

import pytest

from api.engine import (
    Arena,
    Character,
    EnemyAI,
    Fireball,
    Heal,
    Mage,
    ShieldBash,
    Warrior,
    default_encounters,
)


def test_enemy_ai_heals_below_thirty_percent_hp():
    mage = Mage()
    mage.take_damage(mage.max_hp - 1)

    assert isinstance(EnemyAI().choose_ability(mage, Warrior()), Heal)


def test_enemy_ai_ignores_heal_at_exactly_thirty_percent():
    character = Character(
        "Wounded",
        hp=100,
        attack=5,
        defense=0,
        speed=5,
        mana=100,
        abilities=[Heal()],
    )
    character.take_damage(70)  # 30 HP, exactly 30%

    assert EnemyAI().choose_ability(character, Warrior()) is character.basic_attack


def test_enemy_ai_uses_the_best_affordable_skill():
    ai = EnemyAI()
    mage = Mage()
    warrior = Warrior()

    assert isinstance(ai.choose_ability(mage, warrior), Fireball)
    assert isinstance(ai.choose_ability(warrior, mage), ShieldBash)


def test_enemy_ai_falls_back_to_attack_without_mana():
    mage = Mage()
    mage.mana = 0

    assert EnemyAI().choose_ability(mage, Warrior()) is mage.basic_attack


def test_default_arena_is_five_enemies_then_a_boss_with_rising_difficulty():
    encounters = default_encounters()
    enemies = [encounter.spawn() for encounter in encounters]

    assert len(encounters) == 6
    assert [encounter.boss for encounter in encounters] == [
        False,
        False,
        False,
        False,
        False,
        True,
    ]
    assert all(
        left.max_hp < right.max_hp for left, right in zip(enemies, enemies[1:])
    )
    assert all(
        left.attack < right.attack for left, right in zip(enemies, enemies[1:])
    )
    assert all(
        left.xp_reward < right.xp_reward
        for left, right in zip(encounters, encounters[1:])
    )


def test_arena_progression_awards_rewards_and_clears_the_boss():
    player = Character(
        "Champion",
        hp=5_000,
        attack=2_000,
        defense=500,
        speed=100,
    )
    arena = Arena(player, rng=random.Random(7))

    results = arena.run()

    assert len(results) == 6
    assert [result.stage for result in results] == [1, 2, 3, 4, 5, 6]
    assert all(result.victory for result in results)
    assert results[-1].boss
    assert arena.is_complete
    assert not arena.defeated
    assert arena.boss_defeated
    assert arena.xp == sum(encounter.xp_reward for encounter in arena.encounters)
    assert arena.gold == sum(encounter.gold_reward for encounter in arena.encounters)


def test_arena_applies_rewards_after_each_stage():
    encounters = default_encounters()[:2]
    player = Character(
        "Champion",
        hp=5_000,
        attack=2_000,
        defense=500,
        speed=100,
    )
    arena = Arena(player, encounters, rng=random.Random(2))

    first = arena.fight_next()
    assert first.victory
    assert arena.xp == first.xp_gained == encounters[0].xp_reward
    assert arena.gold == first.gold_gained == encounters[0].gold_reward
    assert arena.stage_index == 1

    second = arena.fight_next()
    assert second.total_xp == first.xp_gained + second.xp_gained
    assert second.total_gold == first.gold_gained + second.gold_gained
    assert arena.is_complete

    with pytest.raises(RuntimeError):
        arena.fight_next()


def test_arena_stops_on_defeat_without_a_reward():
    player = Character("Weakling", hp=5, attack=0, defense=0, speed=1)
    arena = Arena(player, rng=random.Random(1), restore_between_fights=False)

    result = arena.fight_next()

    assert not result.victory
    assert result.xp_gained == 0
    assert result.gold_gained == 0
    assert arena.xp == 0
    assert arena.gold == 0
    assert arena.defeated
    assert arena.stage_index == 0
    assert not arena.is_complete

    with pytest.raises(RuntimeError):
        arena.fight_next()
