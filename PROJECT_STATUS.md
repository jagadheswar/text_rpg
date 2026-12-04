# Project Status — Text RPG Arena

Last updated: 2026-12-04

## Overview

A stateless turn-based RPG:

- **Backend:** FastAPI + pure-Python battle engine (`api/`)
- **Frontend:** Next.js App Router + React + Framer Motion (`frontend/`)
- **Visual direction:** collectible trading-card UI with gold frames, rarity colors,
  holographic hover, original SVG art, glowing HP/mana bars, and combat animations
- **API contract:** the client sends the complete battle state back on every action;
  the server keeps no battle memory

## Current State

The application is feature-complete for the requested scope and has been
browser-tested end to end. The last source changes were the step-by-step tutorial,
accessibility improvements, and the expanded README. TypeScript typechecking
passes; the production build and backend tests should be re-run once more after
those final changes (see Remaining Tasks).

## Completed Tasks

### Backend

- [x] Stateless FastAPI API with:
  - `GET /api/classes`
  - `POST /api/battle/start`
  - `POST /api/battle/action`
- [x] Pure-Python engine: classes, abilities, mana, cooldowns, status effects,
  crits, dodges, healing, poison ticks, turn order, win/loss/draw handling
- [x] Pydantic schemas and service layer
- [x] CORS enabled for separate frontend/API deployments
- [x] Vercel function configuration (`vercel.json`) and Python 3.12 pin
- [x] Backend test suite: **22 tests passing**

### Frontend

- [x] Title screen with Play, Tutorial, sound toggle, progress record
- [x] Class Select with Warrior/Mage/Rogue cards, stats, skills, rarity, flip animation
- [x] Battle screen with:
  - player/enemy cards and original SVG character art
  - glowing red HP and blue mana bars
  - turn order and turn indicator
  - skill hand with mana/cooldown states
  - scrolling combat log
  - attack/heal/crit/miss animations
  - floating damage/heal numbers and screen shake
- [x] Result screen with victory/defeat cards, rewards, Next Battle, Retry, Home
- [x] Local progress persistence (`wins`, `gold`, `xp`, `battles`)
- [x] Web Audio sound effects and persisted sound preference
- [x] Trading-card restyle:
  - metallic gold frames and corner ornaments
  - common/rare/epic/legendary colors
  - holographic hover shine
  - ATK/DEF/HP badges
  - dark navy-to-purple gradients
  - original SVG art for all classes and the goblin enemy
- [x] Responsive layouts verified from 360px to 1280px with no horizontal overflow
- [x] Loading states for class deck and battle start
- [x] Error states with retry for class loading and battle start
- [x] Action-error banner with dismiss control
- [x] Every primary button tested: Play, Tutorial, sound toggle, Back, all class
  flips, every ability, Attack, Next Battle, Retry, Home

### Tutorial

- [x] Replaced the static tutorial list with a six-step wizard:
  1. Turns
  2. Skills and cooldowns
  3. Mana
  4. Status effects
  5. Attackable enemy / healable hero
  6. Rewards
- [x] Illustrated demo panel for every step
- [x] Back / Next navigation, final “Enter the arena” action
- [x] Clickable progress dots with current/completed states
- [x] Keyboard support: ArrowLeft, ArrowRight, Escape
- [x] Focus trap and focus restoration to the Tutorial button
- [x] Background scroll lock while the modal is open
- [x] Overlay click and close-button dismissal
- [x] Reduced-motion support for step transitions
- [x] Step transitions with Framer Motion

### Accessibility / ARIA

- [x] Landmark labelling (`aria-labelledby`) for all screens
- [x] Accessible names for icon-only buttons (close, dismiss error, etc.)
- [x] Descriptive `aria-label` values for skill buttons and sound toggle
- [x] `role="alert"` on error banners
- [x] `role="status"` / `aria-live` on loading and turn-state regions
- [x] `role="log"` on the combat log
- [x] `aria-valuetext` on HP and mana progress bars
- [x] Status-effect group labels
- [x] Inert/aria-hidden inactive card faces during flips
- [x] Screen-change announcements via a visually hidden live region
- [x] `aria-busy` on resolving/busy screens and controls
- [x] Audit found no unnamed buttons and no unlabelled progress bars

### Documentation

- [x] README rewritten with:
  - project structure
  - local backend/frontend setup
  - environment configuration
  - gameplay/tutorial summary
  - API contract
  - test/build commands
  - two-project Vercel deployment steps (Git and CLI)
  - troubleshooting table
- [x] Vercel deployment steps also provided in chat

## Validation Performed

### Passed

- `python -m pytest -q` → **22 passed** (one non-blocking Starlette/httpx
  deprecation warning)
- `npm run typecheck` → passed after the tutorial and ARIA changes
- `npm run build` → passed before the final tutorial/ARIA/README changes;
  needs a final re-run
- Browser full-flow test: Play → Class Select → Battle → Result → Next/Retry/Home
- Tutorial test: all six steps, Back, Next, dots, ArrowLeft/ArrowRight, Escape,
  overlay close, focus trap, focus restore, scroll lock
- Loading/error test: class API 500 → error panel → Retry succeeds;
  battle-start 503 → error banner → flip resets → retry succeeds
- Ability test: all nine abilities clicked successfully:
  - Warrior: Slash, Shield Bash, Rage
  - Mage: Fireball, Frost Bolt, Heal
  - Rogue: Backstab, Poison Dagger, Evade
- Mobile tutorial at 360×800: no horizontal overflow; modal scrolls only 9px
- Desktop tutorial at 1280×1000: all steps and demos render correctly
- Clean run produced no console errors, page errors, or failed network responses

### Not Yet Re-verified After Final Changes

- `npm run build` (latest tutorial/ARIA/CSS changes)
- `python -m pytest -q` (backend unchanged, but a final confirmation is good)
- Full-flow smoke test at 420/768/1024 after the tutorial changes
  (360 and 1280 were re-tested)
- Defeat result screen path (victory path is tested; defeat branch is implemented
  but was not directly exercised in the browser)

## Errors / Known Issues

1. **Ability test false negatives (not app bugs):**
   Rage, Heal, and Evade do not include their ability name in the log text:
   - Rage → “enters a rage, gaining attack and defense.”
   - Heal → “heals for N HP …”
   - Evade → “prepares to evade attacks.”
   The buttons worked; the test assertion was too strict. Update the test to
   check log growth or the specific wording.

2. **Expected console network errors during failure tests:**
   Mocked 500/503 responses produce browser “Failed to load resource” messages.
   These are expected in the error-state tests, not real application errors.

3. **Backend warning:**
   `StarletteDeprecationWarning` recommending `httpx2` in the test client.
   Non-blocking; no action required for this project.

4. **No deployment performed yet:**
   The code is ready for Vercel, but the two projects have not been created and
   the production URL has not been smoke-tested.

## Remaining Tasks

- [ ] Run `python -m pytest -q` once more
- [ ] Run `npm run typecheck`
- [ ] Run `npm run build` after the latest UI changes
- [ ] Update the ability test assertions for Rage/Heal/Evade wording
- [ ] Optionally exercise the defeat result screen
- [ ] Optionally run an axe/Lighthouse accessibility pass
- [ ] Deploy the API project to Vercel
- [ ] Deploy the frontend project with `NEXT_PUBLIC_API_URL` set
- [ ] Smoke-test the deployed flow and confirm CORS/API URL

## Next Steps

1. Re-run the validation commands:
   ```powershell
   python -m pytest -q
   cd frontend
   npm run typecheck
   npm run build
   ```
2. Fix the ability-test log assertions and rerun the browser suite.
3. Deploy the API project (repository root) to Vercel.
4. Verify `https://<api-project>.vercel.app/api/classes` and `/docs`.
5. Deploy the frontend project (`frontend/` root) with:
   ```dotenv
   NEXT_PUBLIC_API_URL=https://<api-project>.vercel.app
   ```
6. Play one full battle on the deployed frontend.
7. Optional: test a defeat, run Lighthouse, and add a deployment badge/URL to
   the README.

## Key Files

| Path | Purpose |
| ---- | ------- |
| `api/index.py` | FastAPI ASGI entrypoint |
| `api/engine/` | Classes, abilities, statuses, combat rules |
| `api/tests/` | Backend tests |
| `frontend/app/page.tsx` | Screen state machine, API flow, progress |
| `frontend/app/globals.css` | Full card UI, tutorial wizard, responsive styles |
| `frontend/components/TitleScreen.tsx` | Title card and menu |
| `frontend/components/ClassSelect.tsx` | Hero cards, holo, flip-to-start |
| `frontend/components/BattleScreen.tsx` | Combat UI, animations, log parsing |
| `frontend/components/ResultScreen.tsx` | Victory/defeat card and rewards |
| `frontend/components/TutorialModal.tsx` | Six-step tutorial wizard |
| `frontend/components/CharacterArt.tsx` | Original SVG character art |
| `frontend/components/CardFrame.tsx` | Ornaments and rarity badges |
| `frontend/lib/api.ts` | API client and error handling |
| `frontend/lib/rarity.ts` | Class/ability/enemy rarity mappings |
| `frontend/lib/use-sound.ts` | Web Audio sound effects |
| `README.md` | Setup, API, tests, Vercel deployment |
| `vercel.json` | Vercel function configuration |
| `.python-version` | Python 3.12 for Vercel |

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
```

- Frontend: <http://localhost:3000>
- API: <http://localhost:8000>
- Swagger: <http://localhost:8000/docs>

## Deployment Summary

Two Vercel projects from the same repository:

1. **API project**
   - Root directory: repository root
   - Framework preset: FastAPI (auto-detected)
   - No environment variables
   - Verify `/api/classes` and `/docs`
2. **Frontend project**
   - Root directory: `frontend`
   - Framework preset: Next.js
   - Environment variable: `NEXT_PUBLIC_API_URL=https://<api-project>.vercel.app`
   - Redeploy after changing the variable because it is inlined at build time

Full step-by-step instructions are in `README.md`.
