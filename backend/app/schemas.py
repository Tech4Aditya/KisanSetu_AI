from pydantic import BaseModel, Field, ConfigDict
from typing import Literal

SoilType = Literal["alluvial", "black", "red", "laterite", "sandy", "loamy"]
Season = Literal["kharif", "rabi", "zaid"]
Irrigation = Literal["rainfed", "limited", "assured"]

class FarmInput(BaseModel):
    farmer_name: str = Field(min_length=2, max_length=120)
    state: str = Field(min_length=2, max_length=80)
    district: str = Field(min_length=2, max_length=80)
    soil_type: SoilType
    land_acres: float = Field(gt=0, le=10000)
    budget_inr: float = Field(gt=0, le=100000000)
    irrigation: Irrigation

class FarmCreated(FarmInput):
    id: int
    model_config = ConfigDict(from_attributes=True)

class CropRequest(BaseModel):
    soil_type: SoilType
    season: Season
    land_acres: float = Field(gt=0, le=10000)
    budget_inr: float = Field(gt=0)
    irrigation: Irrigation
    state: str = "Uttar Pradesh"
    district: str = "Unspecified"

class FertilizerRequest(BaseModel):
    crop: str
    land_acres: float = Field(gt=0)
    soil_test_available: bool = False
    nitrogen_kg_per_acre: float | None = Field(default=None, ge=0)
    phosphorus_kg_per_acre: float | None = Field(default=None, ge=0)
    potassium_kg_per_acre: float | None = Field(default=None, ge=0)

class Scenario(BaseModel):
    crop: str
    area_acres: float = Field(gt=0)
    estimated_cost_per_acre: float = Field(gt=0)
    estimated_revenue_per_acre: float = Field(gt=0)
    risk: Literal["low", "medium", "high"] = "medium"

class SimulatorRequest(BaseModel):
    total_land_acres: float = Field(gt=0)
    budget_inr: float = Field(gt=0)
    scenarios: list[Scenario] = Field(min_length=1, max_length=10)

class SchemeRequest(BaseModel):
    state: str
    land_acres: float = Field(gt=0)
    farmer_category: Literal["small_marginal", "other"] = "small_marginal"
    owns_land: bool = True


class AssistantRequest(BaseModel):
    question: str = Field(min_length=2, max_length=1200)
    context: dict = {}


class RegisterRequest(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=10, max_length=128)
    consent: bool = False

class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=1, max_length=128)
