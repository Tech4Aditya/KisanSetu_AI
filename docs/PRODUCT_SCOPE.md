# Product scope and guardrails

## Target user
Initial validation target: small and marginal farmers in Uttar Pradesh. The prototype accepts state and district fields, but current crop parameters are not yet district-specific.

## MVP user journey
1. Farmer enters plot conditions.
2. Crop engine ranks suitable options and explains score factors.
3. Farmer can estimate fertilizer nutrient needs (prototype endpoint).
4. Farmer compares user-defined crop scenarios in the simulator.
5. Scheme matcher returns potential scheme matches with official links.
6. AI Agronomist will later answer questions using a curated, cited knowledge base.

## Non-negotiable data standards
Every production crop parameter should have: source, geography, crop variety, season, valid-from date, valid-to date, unit and reviewer.
Every scheme should have: official source URL, eligibility predicates, exclusions, state coverage, documents, application route, last checked date and verification status.
Every market/weather datum should have provider, observation timestamp, geography and unit.

## Safety and trust
- Never claim eligibility is final.
- Never claim profit is guaranteed.
- Never convert nutrient recommendations into fertilizer product quantities without validated local agronomic guidance.
- Show "insufficient data" rather than inventing a recommendation.
- Keep an audit trail of the data and rules used for each recommendation.
