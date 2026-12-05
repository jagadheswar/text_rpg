"""FastAPI entrypoint for the stateless text RPG API."""

from __future__ import annotations

import sys
from pathlib import Path

# Allow Vercel to load this file directly as the function entrypoint.
_PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(_PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(_PROJECT_ROOT))

import json  # noqa: E402
import math  # noqa: E402

from fastapi import FastAPI, HTTPException, Request  # noqa: E402
from fastapi.encoders import jsonable_encoder  # noqa: E402
from fastapi.exceptions import RequestValidationError  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402
from fastapi.responses import Response  # noqa: E402

from api.schemas import (  # noqa: E402
    BattleActionRequest,
    BattleResponse,
    ClassInfo,
    StartBattleRequest,
)
from api.service import (  # noqa: E402
    BattleConflict,
    BattleRuleError,
    apply_battle_action,
    class_catalog,
    start_battle,
)

app = FastAPI(
    title="Text RPG API",
    version="1.0.0",
    description=(
        "Stateless turn-based battle endpoints. The client sends the full "
        "battle state back on every action; the server keeps no battle memory."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _json_safe(value: object) -> object:
    """Replace non-finite floats so validation errors stay JSON-serializable."""
    if isinstance(value, float) and not math.isfinite(value):
        if math.isnan(value):
            return "NaN"
        return "Infinity" if value > 0 else "-Infinity"
    if isinstance(value, dict):
        return {key: _json_safe(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [_json_safe(item) for item in value]
    return value


@app.exception_handler(RequestValidationError)
async def validation_error_handler(
    request: Request,
    exc: RequestValidationError,
) -> Response:
    """Serialize validation errors without non-finite numbers.

    NaN and Infinity are valid JSON tokens for Python's parser but Pydantic
    rejects them. The default handler echoes the offending value, and
    Starlette cannot serialize it, which would turn a 422 into a 500.
    """
    content = {"detail": _json_safe(jsonable_encoder(exc.errors()))}
    return Response(
        content=json.dumps(content),
        media_type="application/json",
        status_code=422,
    )


@app.get("/", include_in_schema=False)
def root() -> dict[str, object]:
    return {
        "name": "Text RPG API",
        "docs": "/docs",
        "endpoints": [
            "GET /api/classes",
            "POST /api/battle/start",
            "POST /api/battle/action",
        ],
    }


@app.get("/api/classes", response_model=list[ClassInfo])
def get_classes() -> list[ClassInfo]:
    """List playable classes, their stats, and their abilities."""
    return class_catalog()


@app.post("/api/battle/start", response_model=BattleResponse)
def begin_battle(payload: StartBattleRequest) -> BattleResponse:
    """Start a new battle and return the complete initial state."""
    try:
        return start_battle(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/battle/action", response_model=BattleResponse)
def take_action(payload: BattleActionRequest) -> BattleResponse:
    """Apply a player action and return the updated state and new log lines."""
    try:
        return apply_battle_action(payload)
    except BattleConflict as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except (BattleRuleError, ValueError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
