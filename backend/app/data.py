# Demonstration catalogue only. Replace with verified district-level data.
CROPS = [
    {"name":"Paddy","seasons":["kharif"],"soils":["alluvial","loamy","black"],"irrigation":["assured","limited"],"cost_per_acre":14500,"revenue_per_acre":26000,"water_need":"high","risk":"medium"},
    {"name":"Maize","seasons":["kharif","rabi"],"soils":["alluvial","loamy","red"],"irrigation":["rainfed","limited","assured"],"cost_per_acre":9500,"revenue_per_acre":19000,"water_need":"medium","risk":"medium"},
    {"name":"Mustard","seasons":["rabi"],"soils":["alluvial","loamy","sandy"],"irrigation":["rainfed","limited","assured"],"cost_per_acre":8000,"revenue_per_acre":17000,"water_need":"low","risk":"low"},
    {"name":"Wheat","seasons":["rabi"],"soils":["alluvial","loamy","black"],"irrigation":["limited","assured"],"cost_per_acre":12500,"revenue_per_acre":23500,"water_need":"medium","risk":"medium"},
    {"name":"Bajra","seasons":["kharif"],"soils":["sandy","red","loamy"],"irrigation":["rainfed","limited","assured"],"cost_per_acre":6500,"revenue_per_acre":14500,"water_need":"low","risk":"low"},
    {"name":"Moong","seasons":["zaid","kharif"],"soils":["sandy","loamy","alluvial"],"irrigation":["limited","assured"],"cost_per_acre":7000,"revenue_per_acre":16000,"water_need":"low","risk":"medium"},
]
# Eligibility is illustrative and not legal/official determination.
SCHEMES = [
    {"name":"PM-KISAN (illustrative rule)","states":["all"],"min_acres":0,"max_acres":10000,"requires_land_records":True,"description":"Income-support scheme; eligibility has exclusions and must be checked on the official portal.","documents":["Aadhaar","bank account details","land records"],"official_url":"https://pmkisan.gov.in/"},
    {"name":"Kisan Credit Card (KCC)","states":["all"],"min_acres":0,"max_acres":10000,"requires_land_records":False,"description":"Institutional credit facility; lending bank verifies eligibility and terms.","documents":["Identity/address proof","land or cultivation documents as applicable"],"official_url":"https://www.myscheme.gov.in/"},
]
