from .data import CROPS, SCHEMES

def recommend_crops(payload):
    results = []
    for crop in CROPS:
        score = 0
        reasons = []
        if payload.soil_type in crop["soils"]:
            score += 30; reasons.append("soil type is listed as compatible")
        if payload.season in crop["seasons"]:
            score += 30; reasons.append("growing season matches")
        if payload.irrigation in crop["irrigation"]:
            score += 20; reasons.append("irrigation category is compatible")
        total_cost = crop["cost_per_acre"] * payload.land_acres
        if total_cost <= payload.budget_inr:
            score += 20; reasons.append("illustrative input cost fits the stated budget")
        else:
            score -= 15; reasons.append("estimated input cost exceeds the stated budget")
        profit = (crop["revenue_per_acre"] - crop["cost_per_acre"]) * payload.land_acres
        results.append({
            "crop": crop["name"], "score": max(0, min(100, score)),
            "estimated_cost_inr": round(total_cost),
            "estimated_revenue_inr": round(crop["revenue_per_acre"] * payload.land_acres),
            "estimated_gross_margin_inr": round(profit),
            "risk": crop["risk"], "water_need": crop["water_need"],
            "reasons": reasons, "data_status": "illustrative_demo_parameters"
        })
    return sorted(results, key=lambda x: (x["score"], x["estimated_gross_margin_inr"]), reverse=True)[:3]

def fertilizer_plan(payload):
    # Illustrative nutrient quantities, not a fertilizer product prescription.
    # Actual dose must be derived from soil test, local package of practices and crop stage.
    crop = payload.crop.strip().lower()
    baseline = {
        "wheat": (40, 20, 20), "paddy": (45, 20, 20), "maize": (40, 20, 15),
        "mustard": (30, 15, 15), "bajra": (20, 10, 10), "moong": (10, 20, 10)
    }
    n, p, k = baseline.get(crop, (25, 15, 15))
    if payload.soil_test_available:
        n = payload.nitrogen_kg_per_acre if payload.nitrogen_kg_per_acre is not None else n
        p = payload.phosphorus_kg_per_acre if payload.phosphorus_kg_per_acre is not None else p
        k = payload.potassium_kg_per_acre if payload.potassium_kg_per_acre is not None else k
    return {
        "crop": payload.crop, "area_acres": payload.land_acres,
        "indicative_nutrient_totals_kg": {
            "nitrogen": round(n * payload.land_acres, 2),
            "phosphorus": round(p * payload.land_acres, 2),
            "potassium": round(k * payload.land_acres, 2)
        },
        "note": "Illustrative nutrient quantities only. These are not urea/DAP/MOP product quantities or a field prescription. Confirm soil test, local crop guidance and application timing with a qualified agronomist."
    }

def compare_scenarios(payload):
    errors = []
    total_area = sum(s.area_acres for s in payload.scenarios)
    total_cost = sum(s.area_acres * s.estimated_cost_per_acre for s in payload.scenarios)
    if total_area > payload.total_land_acres:
        errors.append("Scenario areas exceed total available land.")
    if total_cost > payload.budget_inr:
        errors.append("Estimated scenario costs exceed the available budget.")
    rows = []
    for s in payload.scenarios:
        cost = s.area_acres * s.estimated_cost_per_acre
        revenue = s.area_acres * s.estimated_revenue_per_acre
        rows.append({"crop":s.crop,"area_acres":s.area_acres,"estimated_cost_inr":round(cost),
                     "estimated_revenue_inr":round(revenue),"estimated_margin_inr":round(revenue-cost),"risk":s.risk})
    return {"valid":not errors,"validation_messages":errors,"total_area_acres":round(total_area,2),
            "total_cost_inr":round(total_cost),"total_estimated_revenue_inr":round(sum(x["estimated_revenue_inr"] for x in rows)),
            "total_estimated_margin_inr":round(sum(x["estimated_margin_inr"] for x in rows)),
            "scenarios":rows,"disclaimer":"All economics are user-entered or illustrative estimates, not guaranteed returns."}

def match_schemes(payload):
    matches = []
    for scheme in SCHEMES:
        state_ok = "all" in scheme["states"] or payload.state.lower() in [s.lower() for s in scheme["states"]]
        land_ok = scheme["min_acres"] <= payload.land_acres <= scheme["max_acres"]
        if state_ok and land_ok:
            matches.append({**scheme,"match_status":"potential_match",
                            "eligibility_note":"Indicative match only. Official authority/bank must verify all conditions, exclusions and current rules."})
    return matches
