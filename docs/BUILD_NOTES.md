# Product build notes

## Product experience
The interface is a responsive farm workspace with six working areas: overview, crop planner, fertilizer plan, farm simulator, schemes and Ask KisanSetu. The visual system uses a restrained paper, forest-green, sage and warm-clay palette with compact typography and an editorial layout.

## What works now
- Crop planner calls the crop scoring API.
- Fertilizer planner calls the nutrient overview API.
- Farm simulator validates land and budget, then calculates the scenario totals.
- Scheme discovery calls the scheme matcher and opens official programme information.
- Ask KisanSetu calls the curated advisory endpoint and returns grounded starter guidance.
- Farm context is shared across workspace screens in client state.

## Still required before real farmer deployment
- Replace demonstration crop and financial assumptions with verified district-specific datasets and citations.
- Validate nutrient guidance with crop- and stage-specific state university recommendations and soil-test interpretation.
- Expand scheme rules, exclusions, geography and last-verified timestamps from official sources.
- Add user authentication and durable farmer profiles if multi-user persistence is required.
- Integrate a genuine LLM/RAG provider only after building a curated, versioned knowledge corpus and source citation layer.
- Connect live weather and mandi providers; show provider, geography and observation timestamp.
