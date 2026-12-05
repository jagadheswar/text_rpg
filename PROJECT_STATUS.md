# Project Status — Text RPG Arena

Last updated: 2026-12-05

## Overview

- **Backend:** FastAPI + pure-Python battle engine (`api/`)
- **Frontend:** Next.js App Router + React + Framer Motion (`frontend/`)
- **Contract:** stateless — the client sends the full battle state on every action
- **Visuals:** trading-card UI, rarity colors, holographic hover, SVG art,
  animated combat, floating numbers, screen shake

## Current State

Feature-complete and verified end to end. Backend tests, lint, typecheck, and
production build all pass. Local backend and frontend run correctly, the full
game loop works for all three classes, and the API rejects malformed input
without 500s. Remaining work is only deployment.

## Validation (2026-12-05)

| Check | Result |
| ----- | ------ |
| `python -m pytest -q` | 24 passed |
| `npm run lint` | passed, 0 problems |
| `npm run typecheck` | passed |
| `npm run build` | passed |
| Browser full flow | passed, no console errors |
| Warrior / Mage / Rogue battles | won, every skill clickable |
| Defeat path | API loss reachable; defeat UI shows 0 rewards |
| Invalid API input sweep | no 500 responses |
| Responsive 360–1280 px | no horizontal overflow |

## Fixes Applied

| Issue | File | Fix |
| ----- | ---- | --- |
| `npm run lint` missing | `frontend/package.json`, `frontend/eslint.config.mjs` | Added ESLint flat config and `lint` script |
| `set-state-in-effect` (progress) | `frontend/lib/progress.ts`, `frontend/app/page.tsx` | Progress moved to `useSyncExternalStore` |
| `set-state-in-effect` (sound) | `frontend/lib/use-sound.ts` | Sound preference moved to `useSyncExternalStore` |
| `set-state-in-effect` (flip reset) | `frontend/components/ClassSelect.tsx` | Flip derived from start error; immediate retry |
| Effect cleanup warning | `frontend/components/BattleScreen.tsx` | Capture timer array inside effect |
| 500 on `NaN`/`Infinity` bodies | `api/index.py` | Custom validation handler sanitizes non-finite values |
| Regression coverage | `api/tests/test_api.py` | Tests for non-finite and crafted state |
| Hardcoded dev URL | `frontend/lib/api.ts` | Removed fallback; `NEXT_PUBLIC_API_URL` only |

## Known Notes

- `StarletteDeprecationWarning` about `httpx2` in the test client is
  non-blocking.
- Rage, Heal, and Evade do not repeat the ability name in the combat log
  ("enters a rage", "heals", "prepares to evade"); this is intentional wording.
- `frontend/.env.local` is gitignored and holds the local API URL.

## Remaining Tasks

- [ ] Deploy the API project (repository root) to Vercel
- [ ] Deploy the frontend project (`frontend/`) with `NEXT_PUBLIC_API_URL`
- [ ] Smoke-test the deployed flow and CORS

## Run Commands

```powershell
# Backend (repository root)
python -m pip install -r requirements-dev.txt
python -m uvicorn api.index:app --reload --port 8000

# Frontend (second terminal)
cd frontend
npm install
copy .env.local.example .env.local
npm run dev

# Checks
python -m pytest -q
cd frontend
npm run lint
npm run typecheck
npm run build
```

## Deployment Summary

1. **API project:** root `.`, framework preset FastAPI, no env vars.
2. **Frontend project:** root `frontend`, env
   `NEXT_PUBLIC_API_URL=https://<api-project>.vercel.app`.
3. Redeploy the frontend after changing `NEXT_PUBLIC_API_URL` (inlined at build).

Full instructions are in `README.md`.
