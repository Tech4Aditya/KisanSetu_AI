# Roadmap implementation status

This file distinguishes implemented MVP work from items that still require real datasets, external credentials or field validation.

| Roadmap area | Current implementation | Still required before production |
|---|---|---|
| Authentication and farmer isolation | Email/password registration and login; Argon2 password hashing; signed bearer tokens; farm CRUD scoped by account; consent timestamp | Email verification, password reset, account deletion, roles, HttpOnly cookies, rate limiting, privacy/legal review |
| Crop data quality | Provenance status and catalogue version returned by API | Replace illustrative crop rules/economics with reviewed district/season/variety datasets |
| Nutrient planning | User-supplied nutrient fields supported by backend schema; output labels its illustrative/user-supplied provenance | Soil-test upload/structured report parsing and validated crop/soil-specific agronomy rules |
| Mandi data | Government data.gov.in endpoint and UI; explicit 503 if API key is absent | Configure API key, validate dataset field mappings, add market/variety/grade/date filters and resilient caching |
| Government schemes | Potential-match rules, official links and explicit unverified status | Verify rules against official sources; store source, geography, exclusions and last-checked date |
| Assistant | Curated advisory cards with source hints; browser Hindi/English voice input where supported | Cited knowledge retrieval, evaluation, Hindi answer quality and safe escalation; no live LLM/RAG is claimed |
| Accessibility/connectivity | Responsive interface and browser speech-to-text control | Hindi-first translation, speech output, offline/low-bandwidth support and device testing |
| Engineering quality | Backend unit tests and GitHub Actions workflow for backend/frontend build | API integration/E2E tests, monitoring, rate limiting, formal migrations and security audit |
| Field validation | Product guardrails and validation checklist documented | Farmer trials and KVK/agronomist review of recommendations and usability |

## Important

The codebase now supports a public demonstration deployment, but it is not a production agricultural advisory system. A working endpoint does not mean the underlying agricultural catalogue has been scientifically validated. The live mandi feed also remains disabled until the operator supplies a data.gov.in API key.
