<div align="center">

# KisanSetu

### Farm intelligence for clearer, more confident farming decisions.

A farmer-oriented decision-support workspace for crop planning, indicative input estimation, farm economics, weather awareness and discovery of farmer-support programmes.

**Built with Next.js · FastAPI · PostgreSQL · Docker**

</div>

---

## Overview

KisanSetu brings several early-stage farm-planning workflows into one workspace. A farmer can maintain a farm profile, compare crop options against basic field conditions, view a general weather forecast, estimate indicative nutrient totals, compare farm-economics scenarios and explore potentially relevant government programmes.

The product is designed around a simple principle:

> A useful farming tool should explain the reasoning behind a suggestion, make its assumptions visible and help the farmer identify what to verify before acting.

The current repository is a **hackathon/MVP demonstration build**. Some recommendation data and rules are illustrative. It is not a certified agronomy service and must not be used as a substitute for local agricultural expertise.

## Product screenshots

The screenshots below are from the current KisanSetu interface.

| Overview | Crop planner |
|---|---|
| ![KisanSetu overview](screenshots/overview.webp) | ![KisanSetu crop planner](screenshots/crop-planner.webp) |

| Fertilizer plan | Government schemes |
|---|---|
| ![KisanSetu fertilizer plan](screenshots/fertilizer-planner.webp) | ![KisanSetu government schemes](screenshots/government-schemes.webp) |

### Ask KisanSetu

![Ask KisanSetu advisor](screenshots/ask-kisansetu.webp)

## Core modules

### 1. Farm overview
- Presents a snapshot of the active farm profile.
- Surfaces key planning context such as landholding, available budget, soil category, location and growing season.
- Provides navigation into the main planning workflows.

### 2. Farm profile
- Create, retrieve and update a farm profile.
- Stores farmer/farm name, state, district, soil type, cultivated area, planning budget and irrigation availability.
- Uses PostgreSQL in the Docker setup.
- Uses SQLite for local backend development when `DATABASE_URL` is not configured.

**Current limitation:** the demo API loads the latest saved farm profile and does not provide authentication or per-user data isolation. Do not expose a shared deployment with real farmer information.

### 3. Crop planner
- Accepts soil type, season, land area, budget, irrigation access, state and district.
- Ranks available crop options using transparent rule-based compatibility scoring.
- Displays matching reasons and indicative cost/revenue figures to help compare options.

**Important:** crop catalogue parameters, compatibility rules and financial assumptions are illustrative demo values. They are not district-validated yield forecasts, market quotations or guaranteed profit estimates.

### 4. Fertilizer plan
- Produces an indicative nutrient overview for a selected crop and cultivated area.
- Shows nitrogen, phosphorus and potassium totals based on the current demo baselines.

**Important:** these figures are not fertilizer-product quantities (such as urea, DAP or MOP), soil-test interpretations or field application prescriptions. Confirm nutrient needs and application rates using a current soil test and local agronomic guidance.

### 5. Farm simulator
- Compares user-defined crop scenarios.
- Checks scenario land allocation and budget constraints.
- Summarises indicative costs, revenue and gross margin so that assumptions can be compared.

The simulator is a planning aid, not a guarantee of market price, yield, income or profitability.

### 6. Government scheme discovery
- Matches the current farm profile against a small catalogue of potentially relevant programmes.
- Shows potential matches and documents to keep handy.
- Provides official-information links where configured.

A potential match is **not** an official eligibility determination. Scheme rules, exclusions, application windows and required documents can change. Confirm details with the relevant department or official portal before applying.

### 7. Ask KisanSetu
- Provides deterministic responses from a small set of curated advisory knowledge cards.
- Uses available farm context such as soil, season and location to frame the response.
- Encourages verification with a local Krishi Vigyan Kendra (KVK) or qualified agricultural expert for field-specific and high-stakes decisions.

**Current implementation:** this is not a live LLM, web-search or retrieval-augmented generation (RAG) assistant. It should not be described as one.

### 8. Weather awareness
- Fetches current general weather conditions and a three-day outlook for a district.
- Uses Open-Meteo geocoding and forecast services.
- Displays provider attribution and retrieval time in the application.

A general forecast is not an official crop-specific agrometeorological advisory. Forecast coverage and geocoding quality depend on the external provider.

## Technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | Next.js 15, React 19, TypeScript | Application interface and user workflows |
| Backend | Python, FastAPI | REST API and application logic |
| Persistence | PostgreSQL 16, SQLAlchemy | Saved farm profile data |
| Local development DB | SQLite | Backend development without PostgreSQL |
| Weather data | Open-Meteo | Geocoding, current conditions and forecast |
| Containers | Docker, Docker Compose | Local multi-service environment |
| Tests | pytest | Backend engine tests |

## Architecture

```text
┌──────────────────────────────┐
│        Farmer / User         │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│      Next.js Frontend        │
│         localhost:3000       │
└──────────────┬───────────────┘
               │ HTTP API
               ▼
┌──────────────────────────────┐
│       FastAPI Backend        │
│         localhost:8000       │
│                              │
│  Farm profile endpoints      │
│  Crop recommendation engine  │
│  Fertilizer overview engine  │
│  Farm simulator              │
│  Scheme matching             │
│  Curated advisory cards      │
│  Weather integration         │
└──────────┬───────────┬───────┘
           │           │
           ▼           ▼
┌────────────────┐  ┌────────────────────┐
│  PostgreSQL    │  │  Open-Meteo APIs   │
│  Farm profiles │  │  Geocoding/Weather│
└────────────────┘  └────────────────────┘
```

### Repository structure

```text
kis_setu_ai/
├── backend/
│   ├── app/
│   │   ├── data.py             # Demo catalogues and reference data
│   │   ├── database.py        # Database connection and setup
│   │   ├── engines.py          # Recommendation and planning logic
│   │   ├── main.py             # FastAPI routes and application entrypoint
│   │   ├── models.py           # SQLAlchemy models
│   │   └── schemas.py          # API request/response schemas
│   ├── tests/
│   │   └── test_engines.py     # Backend engine tests
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── globals.css         # Global styles and design system
│   │   ├── layout.tsx          # Root application layout
│   │   └── page.tsx            # Main workspace UI
│   ├── Dockerfile
│   ├── next.config.ts
│   ├── package.json
│   └── tsconfig.json
├── docs/
│   ├── API_EXAMPLES.md         # Example API requests
│   ├── BUILD_NOTES.md          # Implemented scope and limitations
│   └── PRODUCT_SCOPE.md        # Product scope and data guardrails
├── screenshots/                # Product screenshots used in this README
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Getting started

### Prerequisites

For the recommended Docker setup:

- Docker Desktop (Windows/macOS) or Docker Engine + Docker Compose (Linux)
- Git, if cloning the repository
- Internet access for downloading container images and retrieving weather data

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>
```

Or download the repository ZIP and extract it.

### 2. Create the environment file

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux**

```bash
cp .env.example .env
```

Review `.env` before running. Change the default database password for any environment beyond local development. Never commit your real `.env` file.

### 3. Build and start the application

```bash
docker compose up --build
```

The first run may take several minutes while Docker downloads base images and installs dependencies.

### 4. Open the application

| Service | URL |
|---|---|
| KisanSetu frontend | http://localhost:3000 |
| FastAPI backend | http://localhost:8000 |
| Interactive API documentation | http://localhost:8000/docs |
| API health check | http://localhost:8000/health |

### 5. Stop the application

```bash
docker compose down
```

To rebuild after changing source code:

```bash
docker compose up --build
```

To remove containers **and permanently delete the local PostgreSQL volume/data**:

```bash
docker compose down -v
```

Use `-v` only when you intentionally want a clean database. It deletes saved farm profiles in the local Docker database.

## Run locally without Docker

### Backend

From the repository root:

```bash
cd backend
python -m venv .venv
```

Activate the environment:

```powershell
# Windows PowerShell
.venv\Scripts\Activate.ps1
```

```bash
# macOS / Linux
source .venv/bin/activate
```

Install dependencies and start the API:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

If `DATABASE_URL` is not configured, the backend uses a local SQLite database.

### Frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## API reference

The API is served by FastAPI. For the authoritative live schema, run the backend and visit **http://localhost:8000/docs**.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Service health check |
| `POST` | `/api/v1/farms` | Create/save a farm profile |
| `GET` | `/api/v1/farms/latest` | Retrieve the latest saved farm profile |
| `PUT` | `/api/v1/farms/{farm_id}` | Update a saved farm profile |
| `GET` | `/api/v1/weather/current?district=...&state=...` | Current weather and three-day outlook |
| `POST` | `/api/v1/recommendations/crops` | Rank crop options |
| `POST` | `/api/v1/recommendations/fertilizer` | Calculate indicative nutrient totals |
| `POST` | `/api/v1/simulator/compare` | Compare farm-economics scenarios |
| `POST` | `/api/v1/schemes/match` | Find potential scheme matches |
| `POST` | `/api/v1/assistant/ask` | Return a curated advisory response |

Example request bodies are available in [`docs/API_EXAMPLES.md`](docs/API_EXAMPLES.md).

## Running tests

From the repository root:

```bash
cd backend
python -m pytest -q
```

The current automated tests cover backend engine behaviour. They do not constitute end-to-end validation of every frontend interaction or external service.

## Data sources and attribution

- **Weather:** [Open-Meteo](https://open-meteo.com/) geocoding and forecast APIs.
- **Crop catalogue, crop-fit rules, indicative economics, nutrient baselines and scheme catalogue:** local illustrative demo data included in the backend.

The current build does not connect to a live mandi-price feed or a verified district-level agricultural dataset. Do not present demo values as official or real-time government data.

## Responsible-use and safety notes

KisanSetu is an informational planning tool. Before acting on recommendations:

1. Verify crop suitability with local, current agricultural guidance for the district, season and variety.
2. Use a recent soil test and consult a qualified agronomist/KVK for nutrient requirements and fertilizer application rates.
3. Verify scheme eligibility, exclusions, documents and application dates through the official scheme portal or department.
4. Treat simulator output as scenario arithmetic based on entered assumptions, not a forecast or promise of income.
5. Treat weather information as a general forecast, not a crop-specific warning service.

Do not use the current demo to make high-stakes crop-protection, pesticide, fertilizer-dosing or financial decisions without qualified local verification.

## Known limitations and roadmap

### Current limitations

- No authentication, roles or per-farmer authorization.
- Latest-profile workflow is not isolated by user account.
- Crop compatibility and financial assumptions are illustrative, not district- and variety-validated.
- Fertilizer output is an indicative nutrient overview, not a product-dose recommendation.
- Scheme catalogue and matching rules are incomplete and illustrative.
- Ask KisanSetu uses curated deterministic knowledge cards, not a live LLM/RAG pipeline.
- Weather data is general forecast data, not a crop-specific agrometeorological advisory.
- No live mandi-price integration.
- Frontend and backend do not yet have a comprehensive end-to-end test suite.

### Recommended next milestones

1. Add authentication, farmer-level authorization, consent and privacy controls.
2. Replace illustrative crop parameters with versioned, cited, district/season/variety-specific datasets reviewed by agricultural experts.
3. Validate fertilizer logic with soil-test inputs and local agricultural university/KVK recommendations.
4. Integrate official mandi data with commodity, variety, grade, market, timestamp and transport-cost context.
5. Maintain a source URL, eligibility predicates, exclusions, geography and last-verified date for every government scheme.
6. Build a cited agricultural knowledge base and evaluate retrieval quality before describing the assistant as RAG-powered.
7. Add Hindi-first accessibility, voice input/output and low-connectivity support.
8. Add API integration tests, frontend end-to-end tests, observability, rate limiting and deployment security.
9. Conduct field validation with farmers and KVK/agronomy experts before any real-world rollout.

## Contributing

Contributions are welcome. A good contribution should:

- Explain the user problem it addresses.
- Include tests for changed backend logic.
- Preserve source attribution and units for external data.
- Avoid turning illustrative assumptions into claims of verified agricultural advice.
- Update documentation when an endpoint, workflow or limitation changes.

Suggested workflow:

```bash
git checkout -b feature/your-change
# Make and test your changes
git add .
git commit -m "Add: describe your change"
git push -u origin feature/your-change
```

Then open a pull request against the default branch.

## License

No license has been specified yet. Until a license is added, do not assume that this repository grants permission to reuse, redistribute or commercially exploit its code. Add a `LICENSE` file before publishing an explicit open-source license.

---

<div align="center">

**KisanSetu — Thoughtful tools for better farming decisions.**

Built around the farmer, always.

</div>
