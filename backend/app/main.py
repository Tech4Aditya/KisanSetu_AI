from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timezone, timedelta
from urllib.parse import quote
from urllib.request import Request, urlopen
import json
import os
import secrets
from jose import jwt, JWTError
from pwdlib import PasswordHash
from .database import Base, engine, get_db
from . import models
from .schemas import FarmInput, CropRequest, FertilizerRequest, SimulatorRequest, SchemeRequest, AssistantRequest, RegisterRequest, LoginRequest
from .engines import recommend_crops, fertilizer_plan, compare_scenarios, match_schemes

Base.metadata.create_all(bind=engine)
# Lightweight forward migration for databases created by the earlier demo.
from sqlalchemy import inspect, text
try:
    if "farms" in inspect(engine).get_table_names():
        cols = {c["name"] for c in inspect(engine).get_columns("farms")}
        if "user_id" not in cols:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE farms ADD COLUMN user_id INTEGER REFERENCES users(id)"))
    if "users" in inspect(engine).get_table_names():
        user_cols = {c["name"] for c in inspect(engine).get_columns("users")}
        if "consent_at" not in user_cols:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE users ADD COLUMN consent_at TIMESTAMP NULL"))
except Exception:
    # Startup health remains visible; deployment logs will show migration failures.
    raise

JWT_SECRET = os.getenv("JWT_SECRET", "")
if len(JWT_SECRET) < 32 and os.getenv("ENVIRONMENT", "development") == "production":
    raise RuntimeError("JWT_SECRET must be at least 32 characters in production")
if not JWT_SECRET:
    JWT_SECRET = secrets.token_urlsafe(48)
JWT_ALGORITHM = "HS256"
TOKEN_MINUTES = int(os.getenv("TOKEN_EXPIRE_MINUTES", "10080"))
password_hasher = PasswordHash.recommended()
app = FastAPI(title="KisanSetu AI API", version="0.1.0",
              description="Explainable farm decision-support prototype. Demo data is clearly labelled.")
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])

@app.get("/health")
def health():
    return {"status":"ok","service":"kisansetu-api","environment":os.getenv("ENVIRONMENT", "development")}

def issue_token(user_id: int):
    expires = datetime.now(timezone.utc) + timedelta(minutes=TOKEN_MINUTES)
    return jwt.encode({"sub": str(user_id), "exp": expires}, JWT_SECRET, algorithm=JWT_ALGORITHM)

def current_user(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Sign in to access your farm workspace.")
    try:
        payload = jwt.decode(authorization[7:], JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = int(payload.get("sub", "0"))
    except (JWTError, ValueError):
        raise HTTPException(status_code=401, detail="Session is invalid or expired. Sign in again.")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="Account not found. Sign in again.")
    return user

@app.post("/api/v1/auth/register")
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    if not payload.consent:
        raise HTTPException(status_code=422, detail="Please accept the privacy notice to create an account.")
    if "@" not in email or email.startswith("@") or email.endswith("@"):
        raise HTTPException(status_code=422, detail="Enter a valid email address.")
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    user = models.User(email=email, password_hash=password_hasher.hash(payload.password), consent_at=datetime.utcnow())
    db.add(user); db.commit(); db.refresh(user)
    return {"access_token": issue_token(user.id), "token_type": "bearer", "email": user.email}

@app.post("/api/v1/auth/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email.strip().lower()).first()
    if not user or not password_hasher.verify(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    return {"access_token": issue_token(user.id), "token_type": "bearer", "email": user.email}

@app.get("/api/v1/auth/me")
def me(user: models.User = Depends(current_user)):
    return {"id": user.id, "email": user.email}

def serialize_farm(farm):
    return {"id": farm.id, "farmer_name": farm.farmer_name, "state": farm.state,
            "district": farm.district, "soil_type": farm.soil_type,
            "land_acres": farm.land_acres, "budget_inr": farm.budget_inr,
            "irrigation": farm.irrigation,
            "created_at": farm.created_at.isoformat() if farm.created_at else None}

@app.post("/api/v1/farms")
def create_farm(payload: FarmInput, db: Session = Depends(get_db), user: models.User = Depends(current_user)):
    farm = models.Farm(**payload.model_dump(), user_id=user.id)
    db.add(farm); db.commit(); db.refresh(farm)
    return serialize_farm(farm)

@app.get("/api/v1/farms/latest")
def latest_farm(db: Session = Depends(get_db), user: models.User = Depends(current_user)):
    farm = db.query(models.Farm).filter(models.Farm.user_id == user.id).order_by(models.Farm.created_at.desc(), models.Farm.id.desc()).first()
    return serialize_farm(farm) if farm else None

@app.put("/api/v1/farms/{farm_id}")
def update_farm(farm_id: int, payload: FarmInput, db: Session = Depends(get_db), user: models.User = Depends(current_user)):
    farm = db.query(models.Farm).filter(models.Farm.id == farm_id, models.Farm.user_id == user.id).first()
    if farm is None:
        raise HTTPException(status_code=404, detail="Farm profile not found")
    for key, value in payload.model_dump().items():
        setattr(farm, key, value)
    db.commit(); db.refresh(farm)
    return serialize_farm(farm)

@app.get("/api/v1/weather/current")
def current_weather(district: str, state: str = "Uttar Pradesh", user: models.User = Depends(current_user)):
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
def crops(payload: CropRequest, user: models.User = Depends(current_user)):
    return {"recommendations":recommend_crops(payload),
            "data_provenance":{"status":"illustrative_demo_data","catalogue_version":"0.1.0","source":"KisanSetu starter catalogue","last_verified":None},
            "notice":"Prototype scoring uses illustrative crop parameters. Validate with local agricultural experts before real-world use."}

@app.post("/api/v1/recommendations/fertilizer")
def fertilizer(payload: FertilizerRequest, user: models.User = Depends(current_user)):
    result = fertilizer_plan(payload)
    result["data_provenance"] = {"status":"illustrative_baseline_or_user_supplied_soil_test_values", "source":"KisanSetu starter nutrient baselines", "last_verified":None}
    return result

@app.post("/api/v1/simulator/compare")
def simulator(payload: SimulatorRequest, user: models.User = Depends(current_user)):
    result = compare_scenarios(payload)
    if not result["valid"]:
        raise HTTPException(status_code=422, detail=result)
    return result

@app.post("/api/v1/schemes/match")
def schemes(payload: SchemeRequest, user: models.User = Depends(current_user)):
    return {"matches":match_schemes(payload),
            "data_provenance":{"status":"illustrative_catalogue","last_verified":None,"note":"Catalogue rules are not live-verified. Confirm with the official programme authority."},
            "notice":"Potential matches only. Check current official rules and exclusions before applying."}


@app.get("/api/v1/data-sources")
def data_sources():
    return {"sources":[
        {"name":"Open-Meteo Geocoding and Forecast API","domain":"Weather","url":"https://open-meteo.com/","status":"live_external_api","coverage":"Geocoded district/city forecast; not a crop-specific advisory"},
        {"name":"AGMARKNET / data.gov.in daily mandi prices","domain":"Market prices","url":"https://agmarknet.gov.in/","status":"live_when_DATA_GOV_IN_API_KEY_configured","coverage":"Commodity/market records exposed by the configured government dataset"},
        {"name":"KisanSetu crop catalogue","domain":"Crop planning","url":None,"status":"illustrative_demo_data","coverage":"Not district/variety validated"},
        {"name":"KisanSetu nutrient baselines","domain":"Nutrient overview","url":None,"status":"illustrative_demo_data","coverage":"Not a soil-test-based fertilizer prescription"},
        {"name":"Government programme catalogue","domain":"Schemes","url":"https://www.myscheme.gov.in/","status":"reference_links_not_live_verified","coverage":"Potential match only; official eligibility must be checked"}
    ]}

@app.get("/api/v1/market/mandi")
def mandi_prices(state: str, commodity: str, limit: int = 20, user: models.User = Depends(current_user)):
    """Fetch government market-price records when a data.gov.in API key is configured."""
    api_key = os.getenv("DATA_GOV_IN_API_KEY")
    if not api_key:
        raise HTTPException(status_code=503, detail="Live mandi data is not configured. Set DATA_GOV_IN_API_KEY from data.gov.in to enable this feed.")
    from urllib.parse import urlencode
    params = {"api-key": api_key, "format": "json", "limit": max(1, min(limit, 100)),
              "filters[state]": state, "filters[commodity]": commodity}
    url = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?" + urlencode(params)
    try:
        req = Request(url, headers={"User-Agent":"KisanSetu/1.0"})
        with urlopen(req, timeout=12) as response:
            payload = json.loads(response.read().decode("utf-8"))
        records = payload.get("records", [])
        return {"records": records, "count": len(records), "source": "AGMARKNET via data.gov.in",
                "source_url": "https://agmarknet.gov.in/", "retrieved_at": datetime.now(timezone.utc).isoformat(),
                "notice": "Reported market observations, not a guaranteed farm-gate sale price. Check grade, variety, date and transport costs."}
    except Exception as exc:
        raise HTTPException(status_code=502, detail="Government mandi data service is temporarily unavailable.") from exc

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
def ask_advisor(payload: AssistantRequest, user: models.User = Depends(current_user)):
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
    return {"answer": answer, "mode": "curated_advisory_cards", "sources": [matched["source"]] if matched else [], "grounding": "The answer is based on the starter advisory knowledge cards, not a live web search or a generative model."}
