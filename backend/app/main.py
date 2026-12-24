from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from urllib.parse import quote
from urllib.request import Request, urlopen
import json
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

def serialize_farm(farm):
    return {"id": farm.id, "farmer_name": farm.farmer_name, "state": farm.state,
            "district": farm.district, "soil_type": farm.soil_type,
            "land_acres": farm.land_acres, "budget_inr": farm.budget_inr,
            "irrigation": farm.irrigation,
            "created_at": farm.created_at.isoformat() if farm.created_at else None}

@app.post("/api/v1/farms")
def create_farm(payload: FarmInput, db: Session = Depends(get_db)):
    farm = models.Farm(**payload.model_dump())
    db.add(farm); db.commit(); db.refresh(farm)
    return serialize_farm(farm)

@app.get("/api/v1/farms/latest")
def latest_farm(db: Session = Depends(get_db)):
    farm = db.query(models.Farm).order_by(models.Farm.created_at.desc(), models.Farm.id.desc()).first()
    return serialize_farm(farm) if farm else None

@app.put("/api/v1/farms/{farm_id}")
def update_farm(farm_id: int, payload: FarmInput, db: Session = Depends(get_db)):
    farm = db.query(models.Farm).filter(models.Farm.id == farm_id).first()
    if farm is None:
        raise HTTPException(status_code=404, detail="Farm profile not found")
    for key, value in payload.model_dump().items():
        setattr(farm, key, value)
    db.commit(); db.refresh(farm)
    return serialize_farm(farm)

@app.get("/api/v1/weather/current")
def current_weather(district: str, state: str = "Uttar Pradesh"):
    """Fetch current conditions and a short forecast from Open-Meteo (no API key)."""
    query = quote(district)
    headers = {"User-Agent": "KisanSetu/1.0 (farm-planning demo)"}
    try:
        geo_req = Request(f"https://geocoding-api.open-meteo.com/v1/search?name={query}&count=10&countryCode=IN&language=en&format=json", headers=headers)
        with urlopen(geo_req, timeout=8) as response:
            geo = json.loads(response.read().decode("utf-8"))
        results = geo.get("results") or []
        if not results:
            raise HTTPException(status_code=404, detail="Could not locate this district. Check the spelling or try a nearby city.")
        state_match = next((item for item in results if state.lower() in str(item.get("admin1", "")).lower()), None)
        place = state_match or results[0]
        lat, lon = place["latitude"], place["longitude"]
        forecast_url = ("https://api.open-meteo.com/v1/forecast?latitude=" + str(lat) +
                        "&longitude=" + str(lon) +
                        "&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code" +
                        "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=3&timezone=auto")
        forecast_req = Request(forecast_url, headers=headers)
        with urlopen(forecast_req, timeout=8) as response:
            data = json.loads(response.read().decode("utf-8"))
        current = data.get("current", {})
        daily = data.get("daily", {})
        days = [{"date": daily.get("time", [])[i],
                 "max_c": daily.get("temperature_2m_max", [])[i],
                 "min_c": daily.get("temperature_2m_min", [])[i],
                 "rain_probability": daily.get("precipitation_probability_max", [])[i]}
                for i in range(min(3, len(daily.get("time", []))))]
        return {"location": {"name": place.get("name"), "admin1": place.get("admin1"), "country": place.get("country")},
                "current": current, "daily": days, "timezone": data.get("timezone"),
                "fetched_at": datetime.now(timezone.utc).isoformat(),
                "source": "Open-Meteo forecast and geocoding APIs",
                "source_url": "https://open-meteo.com/"}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Weather service is temporarily unavailable. Try again later.") from exc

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
