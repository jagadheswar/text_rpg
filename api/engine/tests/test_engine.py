"""Focused tests for damage, healing, death, and status effects."""

import random

import pytest

from api.engine import (
    Battle,
    Character,
    Mage,
    Rogue,
    Warrior,
    attack_roll,
    poison,
    rage,
    stun,
)


def _plain_roll(attacker, defender):
    """An attack roll with randomness removed for exact assertions."""
    return attack_roll(
        attacker,
        defender,
        rng=random.Random(0),
        variance=0.0,
        allow_crit=False,
        allow_dodge=False,
    )


def test_damage_is_attack_minus_defense_with_a_minimum_of_one():
    warrior = Warrior("Attacker")
    rogue = Rogue("Target")
    wall = Character("Wall", hp=100, attack=0, defense=99, speed=1)

    assert _plain_roll(warrior, rogue).damage == 11
    assert _plain_roll(warrior, wall).damage == 1


def test_heal_restores_hp_but_never_exceeds_max_hp():
    warrior = Warrior()
    warrior.take_damage(50)

    assert warrior.heal(999) == 50
    assert warrior.hp == warrior.max_hp
    assert warrior.heal(10) == 0


def test_death_clamps_hp_and_prevents_healing():
    mage = Mage()
    dealt = mage.take_damage(1_000)

    assert dealt == mage.max_hp
    assert mage.hp == 0
    assert not mage.is_alive
    assert mage.take_damage(10) == 0
    with pytest.raises(ValueError):
        mage.heal(10)


def test_poison_ticks_each_turn_and_expires():
    rogue = Rogue()
    rogue.add_status(poison(damage=7, turns=2))
    start_hp = rogue.hp

    rogue.end_turn()
    assert rogue.hp == start_hp - 7
    assert len(rogue.status_effects) == 1

    rogue.end_turn()
    assert rogue.hp == start_hp - 14
    assert rogue.status_effects == []


def test_stun_prevents_action_for_one_turn_and_rage_buffs_stats():
    rogue = Rogue()
    rogue.add_status(stun())
    assert rogue.is_stunned
    rogue.end_turn()
    assert not rogue.is_stunned

    warrior = Warrior()
    base_attack, base_defense = warrior.effective_attack, warrior.effective_defense
    warrior.add_status(rage())
    assert warrior.effective_attack == base_attack + 6
    assert warrior.effective_defense == base_defense + 2


def test_battle_acts_in_speed_order_and_produces_a_winner():
    warrior = Warrior()
    mage = Mage()
    rogue = Rogue()
    battle = Battle([warrior, mage], [rogue], rng=random.Random(3))

    assert battle.turn_order()[0] is rogue
    assert battle.run() == "A"
    assert battle.round > 0
