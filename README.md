# Text RPG Arena

A turn-based arena RPG with a stateless **FastAPI** backend and a **Next.js**
frontend, presented as a collectible card game.

- Gold-framed hero and enemy cards with rarity colors (common, rare, epic, legendary)
- Original SVG character art, holographic hover shine, and glowing HP/mana bars
- A six-step in-game tutorial covering turns, skills, mana, status effects, and attacking/healing
- Framer Motion card flips, attacks, heals, floating damage numbers, and screen shake
- Local progress (wins, gold, XP) saved in the browser
- Fully responsive from 360px to 1280px

## Project structure

```text
.
├── api/                  FastAPI app and pure-Python battle engine
│   ├── index.py          ASGI entrypoint (also used by Vercel)
│   ├── engine/           Classes, abilities, status effects, combat rules
│   └── tests/            Backend tests
├── frontend/             Next.js App Router UI
│   ├── app/              Layout, page state machine, global card styles
│   ├── components/       Title, Class Select, Battle, Result, Tutorial
│   └── lib/              API client, types, progress, sound, rarity
├── requirements.txt      Runtime Python dependencies
├── requirements-dev.txt  Test/dev dependencies
├── vercel.json           Vercel function settings for api/index.py
└── .python-version       Python 3.12 for Vercel
```

## Run locally

### Requirements

- Python 3.11+ (3.12 recommended)
- Node.js 20+ and npm

### 1. Backend

From the repository root:

```powershell
python -m pip install -r requirements-dev.txt
python -m uvicorn api.index:app --reload --port 8000
```

- API: <http://localhost:8000>
- Swagger docs: <http://localhost:8000/docs>
- Health check: `GET http://localhost:8000/api/classes`

### 2. Frontend

In a second terminal:

```powershell
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

Open <http://localhost:3000>.

`frontend/.env.local` controls the API base URL:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
```

If the variable is unset, the frontend calls the same origin (`/api/...`). The
backend URL is never hardcoded in the app; `http://localhost:8000` lives only in
`.env.local.example` for local development. When the frontend and API are
deployed as separate Vercel projects, you **must** set `NEXT_PUBLIC_API_URL` to
the API project URL.

## How to play

The title screen has three controls: **Play**, **Tutorial**, and a sound toggle.
The tutorial is a step-by-step guide with Back/Next navigation, progress dots,
keyboard support (Arrow keys, Escape), and an illustrated demo for each concept:

1. **Turns** — one card action per turn; the enemy responds automatically.
2. **Skills** — three signature skills plus a free basic Attack; cooldowns and
   mana costs are shown on each skill card.
3. **Mana** — the blue bar is spent by skills and refills at the start of your turn.
4. **Status effects** — badges such as `Poison · 3` show the remaining duration.
5. **Attack or heal** — the enemy card is attackable, your hero card is healable.
6. **Rewards** — wins grant XP and gold, saved locally in the browser.

## API

The server is stateless. Every action request sends the complete battle state,
and the response contains the updated state plus the new log lines.

| Method | Path                 | Purpose                                       |
| ------ | -------------------- | --------------------------------------------- |
| `GET`  | `/api/classes`       | List playable classes, stats, and abilities   |
| `POST` | `/api/battle/start`  | `{ "class": "warrior", "name": "Hero" }`      |
| `POST` | `/api/battle/action` | `{ "state": { ... }, "action": "slash" }`     |

Actions are case-insensitive. Ability names, plus `attack` / `basic` / `strike`
and `skip` / `wait` / `pass`, are accepted. Enemy turns are resolved on the
server before the response is returned.

## Tests and checks

```powershell
# Backend
python -m pytest -q

# Frontend
cd frontend
npm run lint
npm run typecheck
npm run build
```

## Deploy to Vercel

The cleanest setup is **two Vercel projects from the same repository**: one for
the FastAPI API and one for the Next.js frontend.

### Option A — Git integration (recommended)

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Create the **API project**:
   - **Root Directory:** `.` (repository root)
   - **Framework Preset:** Vercel detects FastAPI from `requirements.txt`
   - **Build Command / Output Directory:** leave the defaults
   - **Environment Variables:** none required
   - Deploy.
4. Verify the API:
   - `https://<api-project>.vercel.app/api/classes` returns the class list
   - `https://<api-project>.vercel.app/docs` opens Swagger UI
   - `vercel.json` keeps `api/index.py` as the function and excludes test files
5. Create the **frontend project** from the same repository:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Next.js
   - **Environment Variable:**
     `NEXT_PUBLIC_API_URL=https://<api-project>.vercel.app`
   - Deploy.
6. Open the frontend URL and play through a battle to confirm the two projects
   are connected.

`NEXT_PUBLIC_*` values are inlined at build time. If you change the API URL,
redeploy the frontend (a new deployment, not just a restart).

### Option B — Vercel CLI

```powershell
npm install -g vercel
vercel login
```

Deploy the API from the repository root:

```powershell
vercel link          # create/select the API project
vercel --prod
```

Deploy the frontend:

```powershell
cd frontend
vercel link          # create/select the frontend project
vercel env add NEXT_PUBLIC_API_URL production
# paste https://<api-project>.vercel.app when prompted
vercel --prod
```

Repeat `vercel env add` for `preview` and `development` if you want the same API
URL in those environments.

### Deployment notes

- The API project uses the FastAPI framework preset; `api/index.py` exposes the
  `app` object and `.python-version` pins Python 3.12.
- CORS is open on the API, so the two Vercel domains can communicate without
  extra configuration.
- Deploy the API first so you have its URL for the frontend environment variable.
- If you use a custom domain for the API, set `NEXT_PUBLIC_API_URL` to that
  domain and redeploy the frontend.

## Troubleshooting

| Symptom | Fix |
| ------- | --- |
| `Failed to fetch` or CORS error | Confirm `NEXT_PUBLIC_API_URL` points at the deployed API and redeploy the frontend. |
| API returns 404 on `/api/classes` | Confirm the API project root is the repository root and that `api/index.py` is present. |
| Frontend calls `localhost` in production | The env var was missing at build time. Add it and redeploy. |
| Port 3000 or 8000 already in use | Stop the other process or run on another port (`--port 3001`). |
