# Tests for api.py, tests written by Claude

from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

import api
import engine_module

client = TestClient(api.app)

SOLVED = "GGGGGGGGG" "OOOOOOOOO" "BBBBBBBBB" "RRRRRRRRR" "WWWWWWWWW" "YYYYYYYYY"
ONE_MOVE_U = "RRRGGGGGG" "GGGOOOOOO" "OOOBBBBBB" "BBBRRRRRR" "WWWWWWWWW" "YYYYYYYYY"


def post_state(state):
    return client.post("/solve", json={"state": state})


def to_moves(move_str):
    return [getattr(engine_module.Move, ch) for ch in move_str]


def fake_solver(result=None, raises=None):
    def solver(state):
        if raises is not None:
            raise raises
        return result
    return solver


def test_home():
    r = client.get("/")
    assert r.status_code == 200
    assert r.json() == "Hello world"


def test_solve_returns_moves(monkeypatch):
    monkeypatch.setattr(api.engine_module, "solve", fake_solver(to_moves("RuFDD")))
    r = post_state(SOLVED)
    assert r.status_code == 200
    assert r.json() == {"moves": "RuFDD"}


def test_solve_already_solved_returns_empty_moves(monkeypatch):
    monkeypatch.setattr(api.engine_module, "solve", fake_solver([]))
    r = post_state(SOLVED)
    assert r.status_code == 200
    assert r.json() == {"moves": ""}


def test_solver_receives_the_state(monkeypatch):
    seen = {}

    def spy(state):
        seen["state"] = state
        return []

    monkeypatch.setattr(api.engine_module, "solve", spy)
    post_state(SOLVED)
    assert seen["state"] == SOLVED


def test_all_move_letters_are_accepted(monkeypatch):
    monkeypatch.setattr(api.engine_module, "solve", fake_solver(to_moves("RrLlUuDdFfBb")))
    assert post_state(SOLVED).json() == {"moves": "RrLlUuDdFfBb"}


def test_real_engine_solved_cube():
    r = post_state(SOLVED)
    assert r.status_code == 200
    assert r.json() == {"moves": ""}


def test_real_engine_one_move_scramble():
    r = post_state(ONE_MOVE_U)
    assert r.status_code == 200
    assert r.json() == {"moves": "u"}


def test_missing_state_field():
    r = client.post("/solve", json={})
    assert r.status_code == 422
    assert r.json()["detail"][0]["type"] == "missing"


def test_state_wrong_type():
    r = client.post("/solve", json={"state": 12345})
    assert r.status_code == 422
    assert r.json()["detail"][0]["type"] == "string_type"


def test_body_is_not_json():
    r = client.post("/solve", content="not json",
                    headers={"Content-Type": "application/json"})
    assert r.status_code == 422


def test_empty_body():
    assert client.post("/solve").status_code == 422


def test_state_too_short():
    r = post_state(SOLVED[:-1])
    assert r.status_code == 422
    assert r.json()["detail"][0]["type"] == "string_too_short"


def test_state_too_long():
    r = post_state(SOLVED + "O")
    assert r.status_code == 422
    assert r.json()["detail"][0]["type"] == "string_too_long"


@pytest.mark.parametrize("bad_char", ["X", "o", "1", " ", "-"])
def test_state_with_invalid_character(bad_char):
    r = post_state(bad_char + SOLVED[1:])
    assert r.status_code == 422
    assert r.json()["detail"][0]["type"] == "string_pattern_mismatch"


def test_state_not_nine_of_each_colour():
    # 54 valid letters, but 10 greens and 8 yellows
    bad = "G" + SOLVED[1:-1] + "G"
    assert len(bad) == 54
    r = post_state(bad)
    assert r.status_code == 422
    assert "exactly 9 times" in r.json()["detail"][0]["msg"]


def test_validation_failure_never_calls_solver(monkeypatch):
    def explode(state):
        raise AssertionError("solver should not be called")

    monkeypatch.setattr(api.engine_module, "solve", explode)
    assert post_state("OOO").status_code == 422


def test_solver_returns_none_gives_422(monkeypatch):
    monkeypatch.setattr(api.engine_module, "solve", fake_solver(None))
    r = post_state(SOLVED)
    assert r.status_code == 422
    assert r.json() == {"detail": "No solution found within search limit"}


def test_solver_value_error_returns_400(monkeypatch):
    monkeypatch.setattr(api.engine_module, "solve", fake_solver(raises=ValueError("bad state")))
    r = post_state(SOLVED)
    assert r.status_code == 400
    assert r.json() == {"detail": "bad state"}


def test_solver_runtime_error_returns_422(monkeypatch):
    monkeypatch.setattr(api.engine_module, "solve", fake_solver(raises=RuntimeError("search limit reached")))
    r = post_state(SOLVED)
    assert r.status_code == 422
    assert r.json() == {"detail": "search limit reached"}


def test_solver_returns_size_move_gives_500(monkeypatch):
    monkeypatch.setattr(api.engine_module, "solve", fake_solver([engine_module.Move.SIZE]))
    r = post_state(SOLVED)
    assert r.status_code == 500
    assert r.json() == {"detail": "Solver returned invalid output"}


@pytest.mark.parametrize("bad_output", ["R'", "D2", "R U", "xyz", "r\n"])
def test_solver_returns_invalid_moves_gives_500(monkeypatch, bad_output):
    monkeypatch.setattr(api.engine_module, "solve", fake_solver([SimpleNamespace(name=bad_output)]))
    r = post_state(SOLVED)
    assert r.status_code == 500
    assert r.json() == {"detail": "Solver returned invalid output"}


def test_get_on_solve_is_not_allowed():
    assert client.get("/solve").status_code == 405


def test_unknown_route():
    assert client.get("/nope").status_code == 404

