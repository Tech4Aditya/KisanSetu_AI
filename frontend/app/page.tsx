"use client";

import { useEffect, useMemo, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const apiFetch = (url:string, init:RequestInit = {}) => {
 const headers = new Headers(init.headers || {}); const token = typeof window !== "undefined" ? localStorage.getItem("kisansetu_token") : null;
 if(token) headers.set("Authorization", `Bearer ${token}`); return fetch(url,{...init,headers});
};
type Tab = "overview" | "crops" | "fertilizer" | "simulator" | "market" | "schemes" | "assistant";
type Crop = {
  crop: string; score: number; estimated_cost_inr: number; estimated_revenue_inr: number;
  estimated_gross_margin_inr: number; risk: string; water_need: string; reasons: string[];
};
const inr = (n:number) => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
const initialFarm = { farmer_name:"Farm Manager", soil_type:"alluvial", season:"rabi", land_acres:"2", budget_inr:"30000", irrigation:"assured", state:"Uttar Pradesh", district:"Gautam Buddha Nagar" };

function Icon({name}:{name:string}) {
  const common = {width:19,height:19,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
  const paths:Record<string,React.ReactNode> = {
    home:<><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
    sprout:<><path d="M12 21v-9"/><path d="M12 12C5 12 4 7 4 4c5 0 8 2 8 8Z"/><path d="M12 14c0-6 3-9 8-9 0 5-2 9-8 9Z"/></>,
    flask:<><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M8 15h8"/></>,
    chart:<><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/></>,
    bank:<><path d="m3 9 9-6 9 6"/><path d="M5 10v8m4-8v8m6-8v8m4-8v8M3 21h18M2 18h20"/></>,
    chat:<><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z"/><path d="M8 11h8M8 14h5"/></>,
    arrow:<><path d="M5 12h14M13 6l6 6-6 6"/></>,
    leaf:<><path d="M20 4C10 4 4 8 4 15a5 5 0 0 0 5 5c7 0 11-6 11-16Z"/><path d="M4 20c3-5 7-8 12-11"/></>,
    pin:<><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    menu:<><path d="M4 6h16M4 12h16M4 18h16"/></>,
    close:<><path d="m6 6 12 12M18 6 6 18"/></>,
    check:<><path d="m5 12 4 4L19 6"/></>,
    sun:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>
  };
  return <svg {...common}>{paths[name] || paths.leaf}</svg>;
}

export default function Home() {
  const [token,setToken]=useState(""); const [authMode,setAuthMode]=useState<"register"|"login">("register");
  const [authEmail,setAuthEmail]=useState(""); const [authPassword,setAuthPassword]=useState("");
  const [authError,setAuthError]=useState(""); const [authBusy,setAuthBusy]=useState(false); const [consentAccepted,setConsentAccepted]=useState(false);
  const [tab,setTab] = useState<Tab>("overview");
  const [farm,setFarm] = useState(initialFarm);
  const [crops,setCrops] = useState<Crop[]>([]);
  const [cropBusy,setCropBusy] = useState(false);
  const [cropError,setCropError] = useState("");
  const [fertCrop,setFertCrop] = useState("wheat");
  const [fertArea,setFertArea] = useState("2");
  const [soilTest,setSoilTest]=useState(false);
  const [soilN,setSoilN]=useState("40"); const [soilP,setSoilP]=useState("20"); const [soilK,setSoilK]=useState("20");
  const [fertResult,setFertResult] = useState<any>(null);
  const [fertBusy,setFertBusy] = useState(false);
  const [simRows,setSimRows] = useState([{crop:"Wheat",area:"1",cost:"12500",revenue:"23500",risk:"medium"},{crop:"Mustard",area:"1",cost:"8000",revenue:"17000",risk:"low"}]);
  const [simResult,setSimResult] = useState<any>(null);
  const [simError,setSimError] = useState("");
  const [schemeResult,setSchemeResult] = useState<any[]>([]);
  const [schemeBusy,setSchemeBusy] = useState(false);
  const [schemeError,setSchemeError] = useState("");
  const [chatInput,setChatInput] = useState("");
  const [messages,setMessages] = useState<{role:"assistant"|"user",text:string}[]>([
    {role:"assistant",text:"Namaste. I can help you think through crop choices, farm inputs and government support. Tell me what you’re planning this season."}
  ]);
  const [chatBusy,setChatBusy] = useState(false);
  const [mobileOpen,setMobileOpen] = useState(false);
  const [savedFarmId,setSavedFarmId] = useState<number|null>(null);
  const [profileBusy,setProfileBusy] = useState(false);
  const [profileMessage,setProfileMessage] = useState("");
  const [weather,setWeather] = useState<any>(null);
  const [weatherBusy,setWeatherBusy] = useState(false);
  const [weatherError,setWeatherError] = useState("");
  const [marketCommodity,setMarketCommodity]=useState("Wheat");
  const [marketState,setMarketState]=useState("Uttar Pradesh");
  const [marketRows,setMarketRows]=useState<any[]>([]);
  const [marketError,setMarketError]=useState("");
  const [marketBusy,setMarketBusy]=useState(false);
  const [speechLang,setSpeechLang]=useState("hi-IN");
  const [listening,setListening]=useState(false);

  useEffect(()=>{ const saved=localStorage.getItem("kisansetu_token"); if(saved) setToken(saved); },[]);
  useEffect(()=>{ if(!token)return; apiFetch(`${API}/api/v1/farms/latest`).then(r=>{if(r.status===401){signOut();return null;}return r.ok?r.json():null;}).then(data=>{if(data?.id){setSavedFarmId(data.id);setFarm(old=>({...old,...data,land_acres:String(data.land_acres),budget_inr:String(data.budget_inr)}));}}).catch(()=>{}); },[token]);
  async function submitAuth(e:React.FormEvent){e.preventDefault();setAuthBusy(true);setAuthError("");try{const r=await fetch(`${API}/api/v1/auth/${authMode}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:authEmail,password:authPassword,consent:authMode==="register"?consentAccepted:undefined})});const d=await r.json();if(!r.ok)throw new Error(d.detail||"Authentication failed.");localStorage.setItem("kisansetu_token",d.access_token);setToken(d.access_token);setAuthPassword("");}catch(e){setAuthError(e instanceof Error?e.message:"Authentication failed.");}finally{setAuthBusy(false);}}
  function signOut(){localStorage.removeItem("kisansetu_token");setToken("");setSavedFarmId(null);setFarm(initialFarm);}


  async function saveFarmProfile(){
    setProfileBusy(true);setProfileMessage("");
    const payload={...farm,land_acres:Number(farm.land_acres),budget_inr:Number(farm.budget_inr)};
    try{
      const url=savedFarmId?`${API}/api/v1/farms/${savedFarmId}`:`${API}/api/v1/farms`;
      const response=await apiFetch(url,{method:savedFarmId?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const data=await response.json();if(!response.ok)throw new Error(data.detail||"Could not save farm profile.");
      setSavedFarmId(data.id);setProfileMessage("Farm profile saved to the database.");
    }catch(error){setProfileMessage(error instanceof Error?error.message:"Could not save farm profile.");}
    finally{setProfileBusy(false);}
  }

  async function loadWeather(){
    if(!farm.district.trim()){setWeatherError("Enter a district first.");return;}
    setWeatherBusy(true);setWeatherError("");
    try{const response=await apiFetch(`${API}/api/v1/weather/current?district=${encodeURIComponent(farm.district)}&state=${encodeURIComponent(farm.state)}`);
      const data=await response.json();if(!response.ok)throw new Error(data.detail||"Weather unavailable.");setWeather(data);
    }catch(error){setWeatherError(error instanceof Error?error.message:"Weather service unavailable.");}
    finally{setWeatherBusy(false);}
  }

  const nav = [
    {id:"overview" as Tab,label:"Overview",icon:"home",group:"WORKSPACE"},
    {id:"crops" as Tab,label:"Crop planner",icon:"sprout",group:"WORKSPACE"},
    {id:"fertilizer" as Tab,label:"Fertilizer plan",icon:"flask",group:"WORKSPACE"},
    {id:"simulator" as Tab,label:"Farm simulator",icon:"chart",group:"WORKSPACE"},
    {id:"market" as Tab,label:"Mandi prices",icon:"chart",group:"WORKSPACE"},
    {id:"schemes" as Tab,label:"Schemes",icon:"bank",group:"SUPPORT"},
    {id:"assistant" as Tab,label:"Ask KisanSetu",icon:"chat",group:"SUPPORT"}
  ];

  async function getCrops() {
    setCropBusy(true); setCropError("");
    try {
      const r = await apiFetch(`${API}/api/v1/recommendations/crops`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...farm,land_acres:Number(farm.land_acres),budget_inr:Number(farm.budget_inr),district:farm.district||"Unspecified"})});
      const d = await r.json(); if(!r.ok) throw new Error(d.detail ? JSON.stringify(d.detail) : "Could not calculate crop options.");
      setCrops(d.recommendations || []);
    } catch(e) { setCropError(e instanceof Error ? e.message : "Could not reach the service."); }
    finally { setCropBusy(false); }
  }

  async function getFertilizer(e:React.FormEvent) {
    e.preventDefault(); setFertBusy(true); setFertResult(null);
    try {
      const r=await apiFetch(`${API}/api/v1/recommendations/fertilizer`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({crop:fertCrop,land_acres:Number(fertArea),soil_test_available:soilTest,nitrogen_kg_per_acre:soilTest?Number(soilN):null,phosphorus_kg_per_acre:soilTest?Number(soilP):null,potassium_kg_per_acre:soilTest?Number(soilK):null})});
      const d=await r.json(); if(!r.ok) throw new Error(d.detail||"Unable to calculate plan."); setFertResult(d);
    } catch(e) { setFertResult({error:e instanceof Error?e.message:"Service unavailable"}); }
    finally { setFertBusy(false); }
  }

  async function runSimulator(e:React.FormEvent) {
    e.preventDefault(); setSimError(""); setSimResult(null);
    try {
      const r=await apiFetch(`${API}/api/v1/simulator/compare`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({total_land_acres:Number(farm.land_acres),budget_inr:Number(farm.budget_inr),scenarios:simRows.map(x=>({crop:x.crop,area_acres:Number(x.area),estimated_cost_per_acre:Number(x.cost),estimated_revenue_per_acre:Number(x.revenue),risk:x.risk}))})});
      const d=await r.json(); if(!r.ok) throw new Error(d.detail?.validation_messages?.join(" ")||"Check land and budget values."); setSimResult(d);
    } catch(e) {setSimError(e instanceof Error?e.message:"Could not calculate scenarios.");}
  }

  async function getMarketPrices(e:React.FormEvent){e.preventDefault();setMarketBusy(true);setMarketError("");setMarketRows([]);try{const url=`${API}/api/v1/market/mandi?state=${encodeURIComponent(marketState)}&commodity=${encodeURIComponent(marketCommodity)}`;const r=await apiFetch(url);const d=await r.json();if(!r.ok)throw new Error(d.detail||"Market data unavailable.");setMarketRows(d.records||[]);}catch(e){setMarketError(e instanceof Error?e.message:"Could not fetch mandi records.");}finally{setMarketBusy(false);}}

  function startVoiceInput(){
    const w=window as any; const Recognition=w.SpeechRecognition||w.webkitSpeechRecognition;
    if(!Recognition){setChatInput("Voice input is not supported in this browser.");return;}
    const recognition=new Recognition();recognition.lang=speechLang;recognition.interimResults=false;recognition.maxAlternatives=1;
    recognition.onresult=(event:any)=>{setChatInput(old=>`${old}${old?" ":""}${event.results[0][0].transcript}`);setListening(false);};
    recognition.onerror=()=>setListening(false);recognition.onend=()=>setListening(false);setListening(true);recognition.start();
  }

  async function getSchemes() {
    setSchemeBusy(true);setSchemeError("");
    try {
      const r=await apiFetch(`${API}/api/v1/schemes/match`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({state:farm.state,land_acres:Number(farm.land_acres),farmer_category:"small_marginal",owns_land:true})});
      const d=await r.json();if(!r.ok)throw new Error("Could not check schemes.");setSchemeResult(d.matches||[]);
    } catch(e){setSchemeError(e instanceof Error?e.message:"Service unavailable.");}
    finally{setSchemeBusy(false);}
  }

  async function sendMessage(e:React.FormEvent) {
    e.preventDefault(); const question=chatInput.trim(); if(!question||chatBusy)return;
    setMessages(old=>[...old,{role:"user",text:question}]);setChatInput("");setChatBusy(true);
    try {
      const r=await apiFetch(`${API}/api/v1/assistant/ask`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,context:{soil_type:farm.soil_type,season:farm.season,state:farm.state,district:farm.district}})});
      const d=await r.json();if(!r.ok)throw new Error("Could not get an answer.");
      setMessages(old=>[...old,{role:"assistant",text:d.answer}]);
    } catch {
      setMessages(old=>[...old,{role:"assistant",text:"I couldn't reach the advisory service just now. Please check the backend connection and try again."}]);
    } finally {setChatBusy(false);}
  }

  function setFarmField(k:string,v:string){setFarm(old=>({...old,[k]:v}));}
  function go(id:Tab){setTab(id);setMobileOpen(false);}

  const pageTitle = nav.find(x=>x.id===tab)?.label || "Overview";
  const totalFarmBudget = useMemo(()=>Number(farm.budget_inr)||0,[farm.budget_inr]);

  if(!token) return <div className="auth-screen"><div className="auth-card"><div className="brand-lockup"><div className="brand-mark"><Icon name="leaf"/></div><div><div className="brand-name">kisansetu<span>.</span></div><div className="brand-caption">FARM INTELLIGENCE · AGILE</div></div></div><div className="overline">YOUR FARM WORKSPACE</div><h1>{authMode==="register"?"Create your farm account.":"Welcome back."}</h1><p>Your farm profile stays associated with your account.</p><form onSubmit={submitAuth}><Field label="Email address"><input type="email" required value={authEmail} onChange={e=>setAuthEmail(e.target.value)} autoComplete="email" placeholder="you@example.com"/></Field><Field label="Password"><input type="password" required minLength={authMode==="register"?10:1} value={authPassword} onChange={e=>setAuthPassword(e.target.value)} autoComplete={authMode==="register"?"new-password":"current-password"} placeholder={authMode==="register"?"At least 10 characters":"Your password"}/></Field>{authMode==="register"&&<label className="consent-row"><input type="checkbox" checked={consentAccepted} onChange={e=>setConsentAccepted(e.target.checked)} required/><span>I agree to the <a href="/privacy">privacy notice</a> and understand this is an MVP farm-planning tool.</span></label>}<button className="button-primary" disabled={authBusy||(authMode==="register"&&!consentAccepted)}>{authBusy?"Please wait…":authMode==="register"?"Create account":"Sign in"} <Icon name="arrow"/></button>{authError&&<p className="inline-error">{authError}</p>}</form><button className="auth-switch" onClick={()=>{setAuthMode(authMode==="register"?"login":"register");setAuthError("");}}>{authMode==="register"?"Already registered? Sign in":"New to KisanSetu? Create an account"}</button><div className="auth-foot">AGILE · KisanSetu · Farm workspace</div></div></div>;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?"sidebar-open":""}`}>
      <div className="brand-lockup">
        <div className="brand-mark"><Icon name="leaf"/></div>
        <div><div className="brand-name">kisansetu<span>.</span></div><div className="brand-caption">FARM INTELLIGENCE</div></div>
        <button className="mobile-close" onClick={()=>setMobileOpen(false)} aria-label="Close menu"><Icon name="close"/></button>
      </div>
      <div className="farm-switcher"><div className="farm-avatar">KS</div><div className="farm-meta"><strong>{farm.farmer_name || "My Farm"}</strong><span><Icon name="pin"/> {farm.district || "Set your district"}</span></div><span className="switch-caret">⌄</span></div>
      {["WORKSPACE","SUPPORT"].map(group=><div className="nav-group" key={group}><div className="nav-label">{group}</div>{nav.filter(n=>n.group===group).map(n=><button key={n.id} className={`nav-item ${tab===n.id?"active":""}`} onClick={()=>go(n.id)}><Icon name={n.icon}/><span>{n.label}</span>{n.id==="assistant"&&<i className="nav-dot"/>}</button>)}</div>)}
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon">✳</div><strong>Growing better, together.</strong><p>Clear information for confident farm decisions.</p><button onClick={()=>go("assistant")}>Talk to KisanSetu <Icon name="arrow"/></button></div>
        <div className="profile-mini"><div className="profile-avatar">AP</div><div><strong>Farm manager</strong><span>Personal workspace</span></div><button className="profile-more" onClick={signOut} title="Sign out">Sign out</button></div>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" onClick={()=>setMobileOpen(true)} aria-label="Open menu"><Icon name="menu"/></button>
        <div className="breadcrumb">Workspace <span>/</span> <strong>{pageTitle}</strong></div>
        <div className="top-actions"><div className="season-pill"><span className="season-dot"/> {farm.season.toUpperCase()} SEASON</div><button className="top-icon" title="Help" onClick={()=>go("assistant")}>?</button><div className="top-avatar">{(farm.farmer_name||"F").slice(0,1).toUpperCase()}</div></div>
      </header>

      <div className="content-wrap">
        {tab==="overview" && <section>
          <div className="page-intro"><div><div className="overline">THURSDAY, 24 DECEMBER 2026 <span>·</span> {farm.state.toUpperCase()}</div><h1>Good afternoon. <em>Let’s plan well.</em></h1><p>A clearer view of your farm, your options and the season ahead.</p></div><button className="button-primary" onClick={()=>go("crops")}>Plan this season <Icon name="arrow"/></button></div>
          <div className="overview-grid">
            <div className="overview-main">
              <div className="section-heading"><div><h2>Your farm at a glance</h2><p>A quick snapshot of the details you’re planning with.</p></div><button className="text-button" onClick={()=>go("crops")}>Edit farm details <Icon name="arrow"/></button></div>
              <div className="metric-grid">
                <div className="metric-card"><div className="metric-top"><span>LANDHOLDING</span><span className="metric-icon green"><Icon name="sprout"/></span></div><div className="metric-value">{farm.land_acres}<small> acres</small></div><div className="metric-foot">Available for cultivation</div></div>
                <div className="metric-card"><div className="metric-top"><span>PLANNING BUDGET</span><span className="metric-icon sand">₹</span></div><div className="metric-value">{inr(totalFarmBudget)}</div><div className="metric-foot">Your available investment</div></div>
                <div className="metric-card"><div className="metric-top"><span>SOIL PROFILE</span><span className="metric-icon green"><Icon name="leaf"/></span></div><div className="metric-value title-case">{farm.soil_type}</div><div className="metric-foot">Selected soil category</div></div>
              </div>
              <div className="feature-panel">
                <div className="feature-copy"><div className="feature-kicker">SEASONAL PLANNING</div><h2>Find the right crop<br/>for your conditions.</h2><p>Compare suitable crops against your soil, water availability and budget before you commit.</p><button className="button-light" onClick={()=>go("crops")}>Open crop planner <Icon name="arrow"/></button></div>
                <div className="field-art" aria-hidden="true"><div className="sun-disc"/><div className="hill hill-back"/><div className="hill hill-front"/><div className="field-lines"><i/><i/><i/><i/><i/></div><div className="plant plant-one">✳</div><div className="plant plant-two">✳</div></div>
              </div>
              <div className="section-heading lower-heading"><div><h2>Make your next move</h2><p>Tools to turn farm information into practical decisions.</p></div></div>
              <div className="action-grid">
                <button className="action-card" onClick={()=>go("fertilizer")}><span className="action-icon sage"><Icon name="flask"/></span><strong>Plan fertilizer</strong><span>Review indicative nutrient needs</span><b>Explore <Icon name="arrow"/></b></button>
                <button className="action-card" onClick={()=>go("simulator")}><span className="action-icon clay"><Icon name="chart"/></span><strong>Compare scenarios</strong><span>See how crop choices affect costs</span><b>Open simulator <Icon name="arrow"/></b></button>
                <button className="action-card" onClick={()=>go("schemes")}><span className="action-icon gold"><Icon name="bank"/></span><strong>Find support</strong><span>Check schemes you may qualify for</span><b>Explore schemes <Icon name="arrow"/></b></button>
              </div>
            </div>
            <aside className="overview-side">
              <div className="side-card season-card"><div className="side-card-head"><span>YOUR FARM PROFILE</span><button onClick={()=>go("crops")}>Edit</button></div><div className="profile-place"><div className="place-icon"><Icon name="pin"/></div><div><strong>{farm.district || "District not set"}</strong><span>{farm.state}</span></div></div><div className="profile-row"><span>Soil type</span><strong className="title-case">{farm.soil_type}</strong></div><div className="profile-row"><span>Water access</span><strong className="title-case">{farm.irrigation}</strong></div><div className="profile-row"><span>Growing season</span><strong className="title-case">{farm.season}</strong></div></div>
              <div className="side-card weather-card"><div className="side-card-head"><span>LOCAL WEATHER</span><button onClick={loadWeather} disabled={weatherBusy}>{weatherBusy?"Loading…":"Refresh"}</button></div>{weather? <><div className="weather-location">{weather.location.name}, {weather.location.admin1||farm.state}</div><div className="weather-temp">{Math.round(weather.current.temperature_2m)}°<small>C</small></div><div className="weather-stats"><span>Humidity <b>{weather.current.relative_humidity_2m}%</b></span><span>Rain now <b>{weather.current.precipitation} mm</b></span><span>Wind <b>{weather.current.wind_speed_10m} km/h</b></span></div><div className="weather-days">{weather.daily.map((day:any)=><div key={day.date}><span>{new Date(day.date+"T00:00:00").toLocaleDateString("en-IN",{weekday:"short"})}</span><b>{Math.round(day.max_c)}° / {Math.round(day.min_c)}°</b><small>{day.rain_probability}% rain</small></div>)}</div><small className="weather-source">Live data · Open-Meteo · {new Date(weather.fetched_at).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</small></>:<><p className="weather-empty">Fetch current conditions and a 3-day outlook for {farm.district}.</p><button className="weather-fetch" onClick={loadWeather} disabled={weatherBusy}>{weatherBusy?"Fetching forecast…":"Get local forecast"} <Icon name="arrow"/></button></>}{weatherError&&<p className="inline-error">{weatherError}</p>}</div>
              <div className="side-card advice-card"><div className="advice-mark">✳</div><div className="advice-label">A NOTE FROM KISANSETU</div><h3>Good decisions<br/>start with good data.</h3><p>A recent soil test can make crop and fertilizer planning more specific to your land.</p><button onClick={()=>go("assistant")}>Ask a question <Icon name="arrow"/></button></div>
              <div className="data-note"><span className="data-dot"/> <div><strong>Stay informed</strong><p>Recommendations are estimates. Confirm local practices with your Krishi Vigyan Kendra or agriculture officer.</p></div></div>
            </aside>
          </div>
        </section>}

        {tab==="crops" && <section>
          <div className="page-intro compact"><div><div className="overline">FIELD PLANNING <span>·</span> CROP SELECTION</div><h1>Choose with <em>confidence.</em></h1><p>Tell us what your land can support. We’ll rank options and show the reasoning.</p></div></div>
          <div className="tool-layout">
            <div className="form-panel"><div className="panel-heading"><span className="step-number">01</span><div><h2>Your field conditions</h2><p>Use the details for the plot you want to plan.</p></div></div>
              <div className="form-fields">
                <Field label="Farmer / farm name"><input value={farm.farmer_name} onChange={e=>setFarmField("farmer_name",e.target.value)} placeholder="Your name or farm name"/></Field>
                <Field label="Soil type"><select value={farm.soil_type} onChange={e=>setFarmField("soil_type",e.target.value)}>{["alluvial","black","red","laterite","sandy","loamy"].map(x=><option key={x}>{x}</option>)}</select></Field>
                <Field label="Growing season"><select value={farm.season} onChange={e=>setFarmField("season",e.target.value)}><option value="kharif">Kharif · Monsoon</option><option value="rabi">Rabi · Winter</option><option value="zaid">Zaid · Summer</option></select></Field>
                <Field label="Land available (acres)"><input type="number" min=".1" step=".1" value={farm.land_acres} onChange={e=>setFarmField("land_acres",e.target.value)}/></Field>
                <Field label="Available budget (₹)"><input type="number" min="1" value={farm.budget_inr} onChange={e=>setFarmField("budget_inr",e.target.value)}/></Field>
                <Field label="Irrigation access"><select value={farm.irrigation} onChange={e=>setFarmField("irrigation",e.target.value)}><option value="rainfed">Rainfed</option><option value="limited">Limited irrigation</option><option value="assured">Assured irrigation</option></select></Field>
                <Field label="District"><input value={farm.district} onChange={e=>setFarmField("district",e.target.value)} placeholder="Your district"/></Field>
                <Field label="State"><input value={farm.state} onChange={e=>setFarmField("state",e.target.value)}/></Field>
              </div>
              <button className="button-primary full-button" onClick={getCrops} disabled={cropBusy}>{cropBusy?"Assessing your field…":"Find suitable crops"} <Icon name="arrow"/></button>
              <button type="button" className="button-outline full-button save-profile-button" onClick={saveFarmProfile} disabled={profileBusy}>{profileBusy?"Saving profile…":savedFarmId?"Update saved farm profile":"Save farm profile"}</button>
              {cropError&&<p className="inline-error">{cropError}</p>}
              {profileMessage&&<p className={profileMessage.includes("saved")?"profile-success":"inline-error"}>{profileMessage}</p>}
              <div className="form-footnote"><Icon name="check"/> {savedFarmId?"Your profile is saved in PostgreSQL.":"Save your profile to keep your farm details between visits."}</div>
            </div>
            <div className="results-panel"><div className="results-title"><div><div className="overline">YOUR RESULTS</div><h2>Recommended crops</h2></div><span className="result-count">{crops.length?`${crops.length} OPTIONS`:"AWAITING INPUT"}</span></div>
              {!crops.length&&!cropBusy&&<div className="empty-state"><div className="empty-illustration"><Icon name="sprout"/></div><h3>Your field, your possibilities.</h3><p>Run the assessment to see crop options ranked against the conditions you entered.</p></div>}
              {cropBusy&&<div className="empty-state"><div className="loader"/><h3>Looking at your conditions…</h3><p>Comparing soil, season, water and budget.</p></div>}
              {crops.map((c,i)=><article className="recommendation-card" key={c.crop}><div className="rec-top"><div className="rank">0{i+1}</div><div className="rec-name"><h3>{c.crop}</h3><span>{c.risk} risk <i/> {c.water_need} water need</span></div><div className="match-score"><strong>{c.score}</strong><small>match score</small></div></div><div className="score-track"><i style={{width:`${c.score}%`}}/></div><div className="rec-finance"><div><small>Est. input cost</small><strong>{inr(c.estimated_cost_inr)}</strong></div><div><small>Est. revenue</small><strong>{inr(c.estimated_revenue_inr)}</strong></div><div><small>Gross margin</small><strong className={c.estimated_gross_margin_inr>=0?"positive":""}>{inr(c.estimated_gross_margin_inr)}</strong></div></div><div className="why-box"><strong>Why this is a match</strong><p>{c.reasons.join(" · ")}</p></div></article>)}
              {crops.length>0&&<p className="disclaimer">Indicative ranking based on demonstration crop parameters. Local variety, sowing window, soil test, weather and market conditions can change the outcome.</p>}
            </div>
          </div>
        </section>}

        {tab==="fertilizer" && <section>
          <div className="page-intro compact"><div><div className="overline">FIELD PLANNING <span>·</span> INPUT MANAGEMENT</div><h1>Plan your <em>nutrients.</em></h1><p>Get an indicative nutrient overview for the crop and area you select.</p></div></div>
          <div className="single-tool"><div className="form-panel"><div className="panel-heading"><span className="step-number">02</span><div><h2>Build a nutrient overview</h2><p>Choose a crop and enter the area you’re cultivating.</p></div></div><form onSubmit={getFertilizer}><div className="form-fields two"><Field label="Crop"><select value={fertCrop} onChange={e=>setFertCrop(e.target.value)}>{["wheat","paddy","maize","mustard","bajra","moong"].map(x=><option key={x} value={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}</select></Field><Field label="Cultivated area (acres)"><input type="number" min=".1" step=".1" value={fertArea} onChange={e=>setFertArea(e.target.value)}/></Field></div><label className="soil-test-toggle"><input type="checkbox" checked={soilTest} onChange={e=>setSoilTest(e.target.checked)}/> I have a soil-test report with nutrient recommendations</label>{soilTest&&<div className="form-fields three"><Field label="Nitrogen kg/acre"><input type="number" min="0" step=".1" value={soilN} onChange={e=>setSoilN(e.target.value)}/></Field><Field label="Phosphorus kg/acre"><input type="number" min="0" step=".1" value={soilP} onChange={e=>setSoilP(e.target.value)}/></Field><Field label="Potassium kg/acre"><input type="number" min="0" step=".1" value={soilK} onChange={e=>setSoilK(e.target.value)}/></Field></div>}<button className="button-primary" disabled={fertBusy}>{fertBusy?"Preparing plan…":"Calculate nutrient overview"} <Icon name="arrow"/></button></form></div>
          {fertResult&&!fertResult.error&&<div className="nutrient-result"><div className="overline">INDICATIVE NUTRIENT TOTALS</div><h2>{fertResult.crop} <span>· {fertResult.area_acres} acres</span></h2><div className="nutrient-grid">{Object.entries(fertResult.indicative_nutrient_totals_kg||{}).map(([k,v])=><div className="nutrient-card" key={k}><span>{k.toUpperCase()}</span><strong>{String(v)} <small>kg</small></strong></div>)}</div><div className="notice-box">{fertResult.note}</div></div>}
          {fertResult?.error&&<p className="inline-error">{fertResult.error}</p>}</div>
        </section>}

        {tab==="simulator" && <section>
          <div className="page-intro compact"><div><div className="overline">FINANCIAL PLANNING <span>·</span> SCENARIO COMPARISON</div><h1>See the <em>trade-offs.</em></h1><p>Compare crop plans before committing your land and investment.</p></div></div>
          <div className="sim-layout"><form className="form-panel" onSubmit={runSimulator}><div className="panel-heading"><span className="step-number">03</span><div><h2>Build your scenarios</h2><p>Enter estimates for each crop in your plan.</p></div></div>
            <div className="sim-global"><div><span>AVAILABLE LAND</span><strong>{farm.land_acres} acres</strong></div><div><span>YOUR BUDGET</span><strong>{inr(totalFarmBudget)}</strong></div></div>
            {simRows.map((row,i)=><div className="scenario-editor" key={i}><div className="scenario-label"><strong>Scenario {i+1}</strong>{simRows.length>1&&<button type="button" onClick={()=>setSimRows(old=>old.filter((_,j)=>j!==i))}>Remove</button>}</div><div className="form-fields two"><Field label="Crop"><input value={row.crop} onChange={e=>setSimRows(old=>old.map((x,j)=>i===j?{...x,crop:e.target.value}:x))}/></Field><Field label="Area (acres)"><input type="number" min=".1" step=".1" value={row.area} onChange={e=>setSimRows(old=>old.map((x,j)=>i===j?{...x,area:e.target.value}:x))}/></Field><Field label="Cost / acre (₹)"><input type="number" min="1" value={row.cost} onChange={e=>setSimRows(old=>old.map((x,j)=>i===j?{...x,cost:e.target.value}:x))}/></Field><Field label="Revenue / acre (₹)"><input type="number" min="1" value={row.revenue} onChange={e=>setSimRows(old=>old.map((x,j)=>i===j?{...x,revenue:e.target.value}:x))}/></Field></div></div>)}
            <div className="sim-actions"><button type="button" className="button-outline" onClick={()=>setSimRows(old=>old.length<5?[...old,{crop:"New crop",area:"0.5",cost:"8000",revenue:"14000",risk:"medium"}]:old)}>+ Add crop</button><button className="button-primary">Compare plans <Icon name="arrow"/></button></div>{simError&&<p className="inline-error">{simError}</p>}
          </form><div className="sim-output">{!simResult?<div className="empty-state"><div className="empty-illustration"><Icon name="chart"/></div><h3>Your comparison will appear here.</h3><p>Add the costs and expected revenue for each crop, then compare the combined plan.</p></div>:<><div className="overline">COMBINED PLAN</div><h2>Estimated outcome</h2><div className="big-number">{inr(simResult.total_estimated_margin_inr)}</div><span className="muted-label">Estimated gross margin</span><div className="sim-summary"><div><span>Total cost</span><strong>{inr(simResult.total_cost_inr)}</strong></div><div><span>Potential revenue</span><strong>{inr(simResult.total_estimated_revenue_inr)}</strong></div><div><span>Land allocated</span><strong>{simResult.total_area_acres} acres</strong></div></div><div className="scenario-breakdown">{simResult.scenarios.map((s:any)=><div key={s.crop}><span>{s.crop} <small>{s.area_acres} acres</small></span><strong>{inr(s.estimated_margin_inr)}</strong></div>)}</div><div className="notice-box">{simResult.disclaimer}</div></>}</div></div>
        </section>}

        {tab==="market" && <section>
          <div className="page-intro compact"><div><div className="overline">MARKET INTELLIGENCE · GOVERNMENT DATA</div><h1>Know the <em>market pulse.</em></h1><p>Look up reported mandi observations for a commodity and state.</p></div></div>
          <form className="form-panel market-form" onSubmit={getMarketPrices}><div className="form-fields two"><Field label="Commodity"><select value={marketCommodity} onChange={e=>setMarketCommodity(e.target.value)}>{["Wheat","Rice","Paddy","Maize","Mustard","Potato","Onion","Tomato","Gram","Soyabean"].map(x=><option key={x}>{x}</option>)}</select></Field><Field label="State"><input value={marketState} onChange={e=>setMarketState(e.target.value)} required/></Field></div><button className="button-primary" disabled={marketBusy}>{marketBusy?"Fetching observations…":"Fetch mandi prices"} <Icon name="arrow"/></button></form>
          {marketError&&<div className="notice-box market-notice">{marketError}<br/><small>Live feed requires a data.gov.in API key configured on the backend. This screen will not substitute sample prices.</small></div>}
          {marketRows.length>0&&<div className="market-results"><div className="section-heading"><div><h2>Reported market observations</h2><p>Check date, variety, grade and market before comparing prices.</p></div><span className="scheme-tag">LIVE SOURCE</span></div><div className="market-table-wrap"><table className="market-table"><thead><tr><th>Market</th><th>Commodity</th><th>Variety</th><th>Min price</th><th>Max price</th><th>Modal price</th><th>Date</th></tr></thead><tbody>{marketRows.map((row:any,i)=><tr key={i}><td>{row.market||row.market_name||"—"}</td><td>{row.commodity||marketCommodity}</td><td>{row.variety||"—"}</td><td>₹{row.min_price??"—"}</td><td>₹{row.max_price??"—"}</td><td><strong>₹{row.modal_price??"—"}</strong></td><td>{row.arrival_date||row.date||"—"}</td></tr>)}</tbody></table></div><div className="notice-box">Source: AGMARKNET via data.gov.in. Observed mandi prices are not guaranteed farm-gate prices. Account for quality, transport and local fees.</div></div>}
          {!marketRows.length&&!marketError&&<div className="empty-state large-empty"><div className="empty-illustration"><Icon name="chart"/></div><h3>Compare reported mandi prices.</h3><p>Choose a commodity and state. The application will fetch government records when the API key is configured.</p></div>}
        </section>}

        {tab==="schemes" && <section>
          <div className="page-intro compact"><div><div className="overline">FARMER SUPPORT <span>·</span> GOVERNMENT PROGRAMMES</div><h1>Find support that <em>fits.</em></h1><p>Explore programmes that may be relevant to your farm profile.</p></div><button className="button-primary" onClick={getSchemes} disabled={schemeBusy}>{schemeBusy?"Checking…":"Check my matches"} <Icon name="arrow"/></button></div>
          <div className="scheme-intro"><div className="scheme-symbol"><Icon name="bank"/></div><div><strong>Based on your current farm profile</strong><p>{farm.state} · {farm.land_acres} acres · Small / marginal farmer category</p></div><button className="text-button" onClick={()=>go("crops")}>Update details <Icon name="arrow"/></button></div>
          {schemeError&&<p className="inline-error">{schemeError}</p>}
          {!schemeResult.length&&!schemeBusy&&<div className="empty-state large-empty"><div className="empty-illustration"><Icon name="bank"/></div><h3>Support, made easier to discover.</h3><p>Check your profile to see potential matches, required documents and official programme links.</p></div>}
          <div className="scheme-list">{schemeResult.map((s:any)=><article className="scheme-card" key={s.name}><div className="scheme-card-top"><span className="scheme-tag">POTENTIAL MATCH</span><span className="scheme-arrow"><Icon name="arrow"/></span></div><h2>{s.name}</h2><p>{s.description}</p><div className="document-list"><strong>Keep these documents handy</strong><div>{(s.documents||[]).map((d:string)=><span key={d}><Icon name="check"/>{d}</span>)}</div></div><div className="scheme-card-bottom"><span>Verify current eligibility before applying.</span><a href={s.official_url} target="_blank" rel="noreferrer">Official information <Icon name="arrow"/></a></div></article>)}</div>
          {schemeResult.length>0&&<div className="notice-box scheme-warning">These are potential matches, not a determination of eligibility. Scheme rules, exclusions and application windows can change. Confirm details with the official department before relying on a match.</div>}
        </section>}

        {tab==="assistant" && <section>
          <div className="page-intro compact"><div><div className="overline">KISANSETU SUPPORT <span>·</span> FARMING GUIDANCE</div><h1>A little help, <em>when you need it.</em></h1><p>Ask practical questions about crop planning, inputs and farmer support.</p></div></div>
          <div className="chat-layout"><div className="chat-context"><div className="assistant-avatar">✳</div><div className="overline">KISANSETU ADVISOR</div><h2>Grounded in your farm context.</h2><p>Your selected soil, season and location are included when you ask a question.</p><div className="context-chip"><span>SOIL</span><strong className="title-case">{farm.soil_type}</strong></div><div className="context-chip"><span>SEASON</span><strong className="title-case">{farm.season}</strong></div><div className="context-chip"><span>LOCATION</span><strong>{farm.district || farm.state}</strong></div><div className="chat-disclaimer">For high-stakes crop protection or fertilizer decisions, confirm with a qualified local agricultural expert.</div></div>
            <div className="chat-panel"><div className="chat-head"><div className="assistant-mini">✳</div><div><strong>KisanSetu Advisor</strong><span><i/> Ready to help</span></div><span className="chat-lang">EN / HI</span></div><div className="chat-messages">{messages.map((m,i)=><div className={`message ${m.role}`} key={i}><div className="message-avatar">{m.role==="assistant"?"✳":"AP"}</div><div className="message-bubble">{m.text}</div></div>)}{chatBusy&&<div className="typing">KisanSetu is thinking…</div>}</div><form className="chat-compose" onSubmit={sendMessage}><select className="speech-language" aria-label="Voice language" value={speechLang} onChange={e=>setSpeechLang(e.target.value)}><option value="hi-IN">HI</option><option value="en-IN">EN</option></select><button type="button" className="voice-button" onClick={startVoiceInput} title="Speak your question">{listening?"Listening…":"Mic"}</button><input value={chatInput} onChange={e=>setChatInput(e.target.value)} placeholder="Ask about your farm…" aria-label="Your question"/><button disabled={chatBusy||!chatInput.trim()} aria-label="Send message"><Icon name="arrow"/></button></form><div className="chat-foot">Answers are informational. Check official and local guidance before acting.</div></div></div>
        </section>}
        <footer className="app-footer"><span>kisansetu<span className="footer-dot">.</span> <small>Thoughtful tools for better farming decisions.</small></span><span>Built around the farmer, always.</span></footer>
      </div>
    </main>
  </div>;
}

function Field({label,children}:{label:string,children:React.ReactNode}) {
  return <div className="field"><label>{label}</label>{children}</div>;
}
