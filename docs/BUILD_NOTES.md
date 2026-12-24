# Product build notes

## Included workflows
- Responsive workspace with overview, crop planner, fertilizer overview, farm simulator, Mandi Prices, scheme discovery and Ask KisanSetu.
- Email/password registration and login with Argon2 password hashing and signed bearer tokens.
- Farm profile create/load/update scoped to the authenticated account.
- Registration consent timestamp and an in-app privacy notice.
- Rule-based crop ranking with matching reasons, illustrative economics and API provenance labels.
- On-demand district weather using Open-Meteo geocoding and forecast endpoints.
- Nutrient overview with optional user-supplied soil-test nutrient values.
- Farm scenario validation and potential scheme matching.
- Curated advisory cards and browser-based Hindi/English speech-to-text where supported.
- Government mandi data endpoint and UI, enabled only when `DATA_GOV_IN_API_KEY` is configured.
- Data source status endpoint, deployment guide and GitHub Actions CI workflow.

## Explicit limitations
- No roles, email verification, password reset or self-service account deletion. Browser tokens are stored in local storage; secure HttpOnly sessions are future work.
- Crop catalogue, compatibility rules and financial values are illustrative demo parameters, not verified district data.
- Nutrient calculations are indicative; user-supplied values are not independently verified and are not fertilizer product doses or prescriptions.
- Scheme catalogue and rules are incomplete and not live-verified; a match is not an eligibility decision.
- Ask KisanSetu uses deterministic curated cards, not an LLM or RAG system. Voice input depends on browser support; voice output and Hindi answer generation are not implemented.
- Weather is a general forecast, not an official crop-specific agrometeorological advisory.
- Mandi data remains unavailable until an operator configures and validates a data.gov.in API key and dataset mapping.
- Backend unit tests exist; full API integration and frontend end-to-end coverage remain incomplete.

## Required before real farmer deployment
Security/privacy review, verified source-backed district crop data, agronomist-reviewed nutrient calculations, official scheme rules with verification dates, validated mandi mappings, robust monitoring, account recovery/deletion, secure sessions, formal migrations and field testing.
