from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
import os
from .database import Base, engine, get_db
from . import models
from .schemas import FarmInput, CropRequest, FertilizerRequest, SimulatorRequest, SchemeRequest, AssistantRequest
from .engines import recommend_crops, fertilizer_plan, compare_scenarios, match_schemes

Base.metadata.create_all(bind=engine)
app = FastAPI(title="KisanSetu AI API", version="0.1.0",
              description="Explainable farm decision-support prototype. Demo data is clearly labelled.")
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])

@app.get("/health")
def health():
    return {"status":"ok","service":"kisansetu-api"}

@app.post("/api/v1/farms")
def create_farm(payload: FarmInput, db: Session = Depends(get_db)):
    farm = models.Farm(**payload.model_dump())
    db.add(farm); db.commit(); db.refresh(farm)
    return {"id":farm.id, **payload.model_dump()}

@app.post("/api/v1/recommendations/crops")
def crops(payload: CropRequest):
    return {"recommendations":recommend_crops(payload),
            "notice":"Prototype scoring uses illustrative crop parameters. Validate with local agricultural experts before real-world use."}

@app.post("/api/v1/recommendations/fertilizer")
def fertilizer(payload: FertilizerRequest):
    return fertilizer_plan(payload)

@app.post("/api/v1/simulator/compare")
def simulator(payload: SimulatorRequest):
    result = compare_scenarios(payload)
    if not result["valid"]:
        raise HTTPException(status_code=422, detail=result)
    return result

@app.post("/api/v1/schemes/match")
def schemes(payload: SchemeRequest):
    return {"matches":match_schemes(payload),
            "notice":"Potential matches only. Check current official rules and exclusions before applying."}


ADVISORY_CARDS = [
    {
        "keywords": ["soil test", "soil health", "mitti", "pH", "npk"],
        "answer": "A soil test is the best starting point before choosing fertilizer quantities. Ask your nearest Krishi Vigyan Kendra, state agriculture department or soil testing laboratory about sample collection. Keep the report because it helps an agronomist interpret pH and available nutrients for your crop. Do not apply a fertilizer dose from a generic online estimate alone.",
        "source": "General soil-testing guidance; confirm the local process with your district agriculture office."
    },
    {
        "keywords": ["wheat", "gehun"],
        "answer": "For wheat, the right variety and sowing window depend on your district, irrigation and local recommendations. Check the current package of practices from your state agricultural university or KVK. Before finalising, compare seed availability, irrigation scheduling and the latest local advisory. The crop figures in this workspace are indicative planning values, not a yield forecast.",
        "source": "Consult the relevant state agricultural university / KVK package of practices."
    },
    {
        "keywords": ["paddy", "rice", "dhan"],
        "answer": "Paddy choice depends strongly on water availability, sowing window, variety duration and local conditions. Compare direct-seeded and transplanted methods only with district-specific guidance. Check the recommended variety and water-management practices from your KVK or state agricultural university before making an input commitment.",
        "source": "Consult the relevant state agricultural university / KVK package of practices."
    },
    {
        "keywords": ["scheme", "subsidy", "pm kisan", "kcc", "loan", "yojana"],
        "answer": "Scheme eligibility can depend on land records, farmer category, exclusions, state rules and current application windows. Start from the official MyScheme portal or the scheme's own government website, then verify the latest conditions with the responsible department or bank. Keep identity, bank and land/cultivation documents available where applicable. A match shown here is not an approval.",
        "source": "https://www.myscheme.gov.in/ and https://pmkisan.gov.in/"
    },
    {
        "keywords": ["fertilizer", "urea", "dap", "khad", "nutrient"],
        "answer": "Fertilizer planning should begin with a soil test and the crop's local package of practices. Nutrient requirements are not the same as bags of urea, DAP or MOP; product calculations depend on nutrient concentration, soil supply, crop stage and application method. Avoid applying a full dose at once unless local guidance specifically recommends it.",
        "source": "Confirm crop- and district-specific recommendations with your KVK or state agricultural university."
    },
    {
        "keywords": ["weather", "rain", "barish", "monsoon"],
        "answer": "Weather-sensitive decisions should use a current district-level forecast and official agrometeorological advisory. Check the India Meteorological Department forecast and your local KVK advisory before irrigation, spraying or sowing decisions. This assistant does not currently fetch live weather.",
        "source": "https://mausam.imd.gov.in/"
    },
    {
        "keywords": ["mandi", "price", "market", "bhav", "sell"],
        "answer": "Before selling, compare prices for the same commodity, variety, grade and market on the same date. Check nearby APMC market information and the government's Agmarknet portal, then account for transport, commission and quality deductions. This assistant does not currently fetch live mandi prices.",
        "source": "https://agmarknet.gov.in/"
    }
]

@app.post("/api/v1/assistant/ask")
def ask_advisor(payload: AssistantRequest):
    question = payload.question.lower()
    matched = next((card for card in ADVISORY_CARDS if any(word in question for word in card["keywords"])), None)
    if matched:
        answer = matched["answer"] + "\n\nReference: " + matched["source"]
    else:
        context = payload.context or {}
        location = ", ".join([str(context.get("district","")).strip(), str(context.get("state","")).strip()]).strip(", ")
        answer = (
            f"I can help you frame the next step. Your current workspace context is "
            f"{context.get('soil_type','soil not set')} soil, {context.get('season','season not set')} season"
            + (f" in {location}" if location else "")
            + ". For a reliable recommendation, please share the crop name and the specific issue (for example: sowing time, pest symptoms, irrigation or input planning). "
            "I don't want to guess on a decision that could affect your crop. For a field-specific answer, verify with your local KVK or agriculture officer."
        )
    return {"answer": answer, "mode": "curated_advisory_cards", "grounding": "The answer is based on the starter advisory knowledge cards, not a live web search or a generative model."}
