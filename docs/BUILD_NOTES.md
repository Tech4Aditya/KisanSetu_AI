# Product build notes

## Included workflows
- Responsive workspace with overview, crop planner, fertilizer overview, simulator, scheme discovery and Ask KisanSetu.
- Farm profile create/load/update backed by PostgreSQL in Docker (SQLite for local backend development).
- Rule-based crop ranking with human-readable matching reasons and indicative economics.
- On-demand district weather using Open-Meteo geocoding and forecast endpoints; provider and retrieval time are displayed.
- Nutrient overview, farm scenario validation, sample scheme matching and curated advisory cards.

## Explicit limitations
- No user authentication or per-farmer access control. The profile endpoint returns the latest profile for the deployment; do not expose a shared instance publicly with real personal data.
- Crop catalogue, compatibility rules and financial values are illustrative demo parameters, not verified district data.
- Fertilizer quantities are illustrative nutrient totals, not urea/DAP/MOP product doses or a prescription.
- Scheme catalogue and rules are incomplete and illustrative; a match is not an eligibility decision.
- Ask KisanSetu uses deterministic curated cards, not an LLM or RAG system.
- Weather is a general forecast and not an official crop-specific agrometeorological advisory. Forecast availability depends on the external provider and geocoding quality.
- Mandi prices are not connected.

## Required before deployment with farmers
Authentication/authorization, privacy review, source-backed district crop data, agronomist-reviewed nutrient calculations, official scheme rules with verification dates, mandi integration, robust monitoring and field testing.
