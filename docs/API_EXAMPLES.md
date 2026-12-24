# API examples

## Crop recommendations

POST `/api/v1/recommendations/crops`

```json
{
  "soil_type": "alluvial",
  "season": "rabi",
  "land_acres": 1.5,
  "budget_inr": 25000,
  "irrigation": "assured",
  "state": "Uttar Pradesh",
  "district": "Gautam Buddha Nagar"
}
```

## Fertilizer plan

POST `/api/v1/recommendations/fertilizer`

```json
{
  "crop": "wheat",
  "land_acres": 1.5,
  "soil_test_available": false
}
```

## Scheme matching

POST `/api/v1/schemes/match`

```json
{
  "state": "Uttar Pradesh",
  "land_acres": 1.5,
  "farmer_category": "small_marginal",
  "owns_land": true
}
```

## Simulator

POST `/api/v1/simulator/compare`

```json
{
  "total_land_acres": 2,
  "budget_inr": 30000,
  "scenarios": [
    {"crop":"Wheat","area_acres":1,"estimated_cost_per_acre":12000,"estimated_revenue_per_acre":22000,"risk":"medium"},
    {"crop":"Mustard","area_acres":1,"estimated_cost_per_acre":8000,"estimated_revenue_per_acre":16000,"risk":"low"}
  ]
}
```

## Save a farm profile

POST `/api/v1/farms`

```json
{
  "farmer_name": "Example Farm",
  "state": "Uttar Pradesh",
  "district": "Gautam Buddha Nagar",
  "soil_type": "alluvial",
  "land_acres": 2,
  "budget_inr": 30000,
  "irrigation": "assured"
}
```

Use `GET /api/v1/farms/latest` to load the most recently saved profile and `PUT /api/v1/farms/{farm_id}` to update it.

## Current weather and 3-day outlook

GET `/api/v1/weather/current?district=Gautam%20Buddha%20Nagar&state=Uttar%20Pradesh`

The response includes the geocoded location, current conditions, three daily summaries, provider attribution and fetch timestamp. Weather is sourced from Open-Meteo; it is not a crop-specific advisory.
