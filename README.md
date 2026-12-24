# KisanSetu

KisanSetu is a farmer-oriented farm-planning workspace. It combines a persistent farm profile, transparent crop-fit scoring, an indicative nutrient overview, farm-economics scenarios, scheme discovery, a small curated advisory assistant, and an on-demand local weather forecast.

> **Important:** This repository is a hackathon/demo build, not a certified agronomy service. Crop cost/revenue assumptions, crop compatibility rules, fertilizer nutrient baselines and scheme matching rules are illustrative. They are not field prescriptions, guaranteed yields/income, or official eligibility decisions. Verify decisions with the relevant Krishi Vigyan Kendra (KVK), state agricultural university, agriculture department or bank.

## Product capabilities

- **Farm profile:** create, reload and update a farm profile stored in PostgreSQL.
- **Crop planner:** transparent rule-based ranking using soil, season, irrigation and budget. Each result shows reasons and indicative economics.
- **Weather:** fetch current conditions and a three-day outlook for a district using Open-Meteo geocoding and forecast APIs. The UI shows the provider and fetch time. A forecast is not a crop-specific agrometeorological advisory.
- **Fertilizer overview:** calculates indicative nutrient totals from demo baselines. It does not convert nutrient requirements into fertilizer product quantities and must not be used as an application prescription.
- **Farm simulator:** compares user-entered crop scenarios and checks land/budget constraints.
- **Scheme discovery:** matches against a tiny illustrative catalogue. A potential match is not eligibility confirmation.
- **Ask KisanSetu:** deterministic curated advisory cards. This is **not** an LLM, live web search or RAG system.

## Run with Docker

Requirements: Docker Desktop with Compose.

1. Copy the environment template:

   ```powershell
   Copy-Item .env.example .env
   ```

   On macOS/Linux: `cp .env.example .env`

2. Change the database password in `.env` for any shared environment. The default is for local development only.
3. Build and start the stack:

   ```bash
   docker compose up --build
   ```
4. Open:
   - Frontend: http://localhost:3000
   - API docs: http://localhost:8000/docs
   - Health: http://localhost:8000/health

Stop containers with `docker compose down`. Use `docker compose down -v` only when you intentionally want to delete the local PostgreSQL volume and all saved farm profiles.

## Run without Docker

### Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Without `DATABASE_URL`, the API uses a local SQLite file. For the Docker stack, it uses PostgreSQL.

### Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Then run `npm run dev`.

## API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | API health |
| POST | `/api/v1/farms` | Save a new farm profile |
| GET | `/api/v1/farms/latest` | Load the latest saved profile |
| PUT | `/api/v1/farms/{farm_id}` | Update a saved profile |
| GET | `/api/v1/weather/current?district=...&state=...` | Current conditions + 3-day forecast |
| POST | `/api/v1/recommendations/crops` | Rank crop options |
| POST | `/api/v1/recommendations/fertilizer` | Indicative nutrient overview |
| POST | `/api/v1/simulator/compare` | Compare farm scenarios |
| POST | `/api/v1/schemes/match` | Find potential scheme matches |
| POST | `/api/v1/assistant/ask` | Curated advisory response |

Interactive schemas and request testing are available at `/docs`.

## Tests

From the `backend` directory:

```bash
python -m pytest -q
```

## Repository layout

```text
backend/       FastAPI, SQLAlchemy models, rules engines and tests
frontend/      Next.js application and responsive UI
docs/          Product scope, build notes and API examples
docker-compose.yml
```

## Before real-world deployment

1. Replace demo crop compatibility and economics with versioned, district/season-specific data from verified sources.
2. Have fertilizer calculations reviewed by agronomists and derive product doses from soil-test results, crop stage and local recommendations.
3. Replace sample scheme rules with official eligibility rules, exclusions, geography, application windows and last-verified dates.
4. Add authentication, per-farmer authorization, audit logs, privacy controls and secure secrets management. The current demo has no login and the latest-profile endpoint is shared by the deployment.
5. Add a source-grounded RAG corpus only after rights, document quality, chunking, retrieval evaluation and citations are addressed.
6. Add an official mandi-price integration with commodity/variety/grade/date matching and transport-cost comparison.
7. Add automated integration tests, deployment monitoring, rate limits and field validation with farmers and KVK/agronomy experts.

## Data and service attribution

Weather data is requested from [Open-Meteo](https://open-meteo.com/). Other recommendation and planning figures in this demo are local illustrative constants, not a live government data feed.

## Push to GitHub

After extracting the ZIP and reviewing `.env.example` (never commit your real `.env`):

```bash
git init
git add .
git commit -m "Build KisanSetu farm decision workspace"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

The `.gitignore` excludes `.env`, local virtual environments, Python caches, Next.js build output and `node_modules`.
