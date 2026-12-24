from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
import os
from .database import Base, engine, get_db
from . import models
from .schemas import FarmInput, CropRequest, FertilizerRequest, SimulatorRequest, SchemeRequest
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
