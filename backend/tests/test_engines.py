from app.schemas import CropRequest, SimulatorRequest, Scenario
from app.engines import recommend_crops, compare_scenarios

def test_crop_recommendation_returns_three():
    request = CropRequest(soil_type="alluvial", season="rabi", land_acres=1,
                          budget_inr=20000, irrigation="assured")
    result = recommend_crops(request)
    assert len(result) == 3
    assert all(0 <= item["score"] <= 100 for item in result)

def test_simulator_calculates_margin():
    request = SimulatorRequest(total_land_acres=2, budget_inr=20000, scenarios=[
        Scenario(crop="Mustard", area_acres=1, estimated_cost_per_acre=8000,
                 estimated_revenue_per_acre=16000)
    ])
    result = compare_scenarios(request)
    assert result["total_estimated_margin_inr"] == 8000
