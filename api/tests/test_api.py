"""API contract tests using FastAPI's TestClient."""

import json

from fastapi.testclient import TestClient

from api.index import app

client = TestClient(app)


def _start(class_name: str = "rogue", name: str = "Player") -> dict:
    response = client.post(
        "/api/battle/start",
        json={"class": class_name, "name": name},
    )
    assert response.status_code == 200, response.text
    return response.json()


def _player_turn_state(payload: dict) -> dict:
    state = payload["state"]
    assert state["finished"] is False
    assert state["turn_order"][state["turn_index"]] == "player"
    return state


def test_get_classes_lists_all_playable_classes():
    response = client.get("/api/classes")

    assert response.status_code == 200
    classes = response.json()
    assert [entry["id"] for entry in classes] == ["warrior", "mage", "rogue"]
    mage = next(entry for entry in classes if entry["id"] == "mage")
    assert mage["hp"] < next(
        entry for entry in classes if entry["id"] == "warrior"
    )["hp"]
    assert {ability["name"] for ability in mage["abilities"]} == {
        "Fireball",
        "Frost Bolt",
        "Heal",
    }


def test_start_returns_plain_json_state_and_player_turn():
    payload = _start("warrior", "Conan")
    state = _player_turn_state(payload)

    assert state["round"] == 1
    assert state["player"]["kind"] == "warrior"
    assert state["player"]["name"] == "Conan"
    assert state["enemy"]["name"] == "Goblin Scrapper"
    assert isinstance(state["player"]["hp"], int)
    assert isinstance(state["player"]["statuses"], list)
    assert payload["log"]
    assert "Battle started" in state["log"][0]


def test_start_validates_class_and_name():
    bad_class = client.post(
        "/api/battle/start",
        json={"class": "bard", "name": "Player"},
    )
    blank_name = client.post(
        "/api/battle/start",
        json={"class": "warrior", "name": "   "},
    )

    assert bad_class.status_code == 422
    assert blank_name.status_code == 422


def test_action_returns_new_state_and_log_without_server_memory():
    payload = _start("rogue", "Shadow")
    state = _player_turn_state(payload)
    state["enemy"]["dodge_chance"] = 0.0
    enemy_hp_before = state["enemy"]["hp"]
    old_log = list(state["log"])

    response = client.post(
        "/api/battle/action",
        json={"state": state, "action": "backstab"},
    )

    assert response.status_code == 200, response.text
    data = response.json()
    new_state = data["state"]
    assert new_state["player"]["mana"] < state["player"]["mana"]
    assert new_state["enemy"]["hp"] < enemy_hp_before
    assert new_state["log"][: len(old_log)] == old_log
    assert any("Backstab" in line for line in data["log"])
    assert new_state["turn_order"][new_state["turn_index"]] == "player"

    # The same original state can be reused: no server-side battle memory.
    replay = client.post(
        "/api/battle/action",
        json={"state": state, "action": "backstab"},
    )
    assert replay.status_code == 200


def test_action_rejects_unknown_ability_and_wrong_turn():
    payload = _start("rogue", "Shadow")
    state = _player_turn_state(payload)

    unknown = client.post(
        "/api/battle/action",
        json={"state": state, "action": "meteor"},
    )
    assert unknown.status_code == 400

    wrong_turn = dict(state)
    wrong_turn["turn_index"] = state["turn_order"].index("enemy")
    response = client.post(
        "/api/battle/action",
        json={"state": wrong_turn, "action": "backstab"},
    )
    assert response.status_code == 409


def test_action_validates_client_supplied_state_bounds():
    payload = _start("rogue", "Shadow")
    state = _player_turn_state(payload)
    state["player"]["hp"] = state["player"]["max_hp"] + 1

    response = client.post(
        "/api/battle/action",
        json={"state": state, "action": "backstab"},
    )

    assert response.status_code == 422


def test_finishing_a_battle_marks_state_finished():
    payload = _start("rogue", "Shadow")
    state = _player_turn_state(payload)
    state["enemy"]["hp"] = 1
    state["enemy"]["dodge_chance"] = 0.0
    state["player"]["attack"] = 999

    response = client.post(
        "/api/battle/action",
        json={"state": state, "action": "backstab"},
    )

    assert response.status_code == 200, response.text
    data = response.json()
    assert data["state"]["finished"] is True
    assert data["state"]["winner"] == "player"
    assert any("wins the battle" in line for line in data["log"])

    finished = client.post(
        "/api/battle/action",
        json={"state": data["state"], "action": "backstab"},
    )
    assert finished.status_code == 409


def test_cors_preflight_is_allowed():
    response = client.options(
        "/api/classes",
        headers={
            "Origin": "https://example.com",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "*"


def test_non_finite_numbers_are_rejected_with_422():
    payload = _start("warrior", "Conan")
    state = _player_turn_state(payload)

    nan_state = json.loads(json.dumps(state))
    nan_state["player"]["crit_chance"] = float("nan")
    nan_response = client.post(
        "/api/battle/action",
        content=json.dumps({"state": nan_state, "action": "attack"}),
        headers={"Content-Type": "application/json"},
    )
    assert nan_response.status_code == 422, nan_response.text
    assert "NaN" in nan_response.text

    inf_state = json.loads(json.dumps(state))
    inf_state["player"]["attack"] = float("inf")
    inf_response = client.post(
        "/api/battle/action",
        content=json.dumps({"state": inf_state, "action": "attack"}),
        headers={"Content-Type": "application/json"},
    )
    assert inf_response.status_code == 422, inf_response.text
    assert "Infinity" in inf_response.text


def test_action_rejects_crafted_or_finished_state():
    payload = _start("rogue", "Shadow")
    state = _player_turn_state(payload)

    duplicate_order = json.loads(json.dumps(state))
    duplicate_order["turn_order"] = ["player", "player"]
    assert (
        client.post(
            "/api/battle/action",
            json={"state": duplicate_order, "action": "backstab"},
        ).status_code
        == 422
    )

    unknown_ability = json.loads(json.dumps(state))
    unknown_ability["player"]["abilities"] = ["Meteor Swarm"]
    assert (
        client.post(
            "/api/battle/action",
            json={"state": unknown_ability, "action": "attack"},
        ).status_code
        == 400
    )

    defeated = json.loads(json.dumps(state))
    defeated["player"]["hp"] = 0
    assert (
        client.post(
            "/api/battle/action",
            json={"state": defeated, "action": "attack"},
        ).status_code
        == 409
    )

    finished = json.loads(json.dumps(state))
    finished["finished"] = True
    finished["winner"] = "enemy"
    assert (
        client.post(
            "/api/battle/action",
            json={"state": finished, "action": "attack"},
        ).status_code
        == 409
    )

