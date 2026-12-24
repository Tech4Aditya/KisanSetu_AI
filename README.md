# KisanSetu AI

A full-stack farm decision-support workspace for farm decision support. This repository starts with working, explainable baseline engines rather than fake AI responses.

## Included in this starter

- **Farm profile API** with input validation.
- **Crop recommendation engine** using transparent rule-based scoring across soil, season, irrigation, budget and land area.
- **Fertilizer planning endpoint** with configurable demo nutrient recommendations. Values are explicitly estimates, not agronomic prescriptions.
- **Farm simulator** for comparing crop scenarios and estimated economics.
- **Scheme matcher** with a small, clearly-labelled sample dataset. Eligibility is indicative and must be verified against official scheme rules.
- **Next.js frontend** with a farm-input form and working API integration.
- **PostgreSQL + Docker Compose** setup.

## Quick start (Docker)

1. Install Docker Desktop.
2. Copy `.env.example` to `.env`.
3. Run:

```bash
docker compose up --build
```

4. Open:
   - Frontend: http://localhost:3000
   - API docs: http://localhost:8000/docs
   - Health: http://localhost:8000/health

The API currently uses PostgreSQL for persistence-ready infrastructure, while the initial recommendation calculations are stateless. The `farms` table is created on startup.

## Run without Docker

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Set `DATABASE_URL` if you want PostgreSQL. For local quick testing, the default is SQLite.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## API overview

- `GET /health`
- `POST /api/v1/farms`
- `POST /api/v1/recommendations/crops`
- `POST /api/v1/recommendations/fertilizer`
- `POST /api/v1/simulator/compare`
- `POST /api/v1/schemes/match`

Interactive documentation is available at `/docs`.

## Important product/data caveats

This is a working prototype foundation, not certified agricultural advice. Crop scores and economics are demonstration heuristics. Fertilizer quantities must be replaced with soil-test-based, crop-stage-specific recommendations validated by an agronomist and local agricultural university. Scheme records are sample rules, not a complete or current government scheme database. Do not present estimated revenue as guaranteed income.

## Next build milestones

1. Replace demo crop/economic parameters with district- and season-specific verified datasets.
2. Add source URL, geography, validity dates and verification status to every scheme.
3. Add soil-test report ingestion and crop-stage fertilizer plans.
4. Add weather and mandi-price providers with caching and timestamps.
5. Build RAG over verified ICAR/state agricultural university documents with citations.
6. Add automated tests and field validation with farmers/agronomists.


## Current advisory behavior

The `/api/v1/assistant/ask` endpoint uses a small curated set of deterministic advisory cards. It is not an LLM or full RAG pipeline. It avoids inventing field-specific prescriptions and asks for more detail when the question is outside its knowledge cards. Live weather and mandi feeds are not connected yet.
