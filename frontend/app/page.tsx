"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
type Crop = {
  crop:string; score:number; estimated_cost_inr:number; estimated_revenue_inr:number;
  estimated_gross_margin_inr:number; risk:string; water_need:string; reasons:string[];
};
const money = (n:number) => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);

export default function Home() {
  const [form,setForm] = useState({soil_type:"alluvial",season:"rabi",land_acres:"1",budget_inr:"20000",irrigation:"assured",state:"Uttar Pradesh",district:""});
  const [crops,setCrops] = useState<Crop[]>([]);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");

  function update(key:string,value:string) { setForm(old=>({...old,[key]:value})); }

  async function submit(e:React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setNotice(""); setCrops([]);
    try {
      const response = await fetch(`${API}/api/v1/recommendations/crops`,{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...form,land_acres:Number(form.land_acres),budget_inr:Number(form.budget_inr),district:form.district || "Unspecified"})
      });
      const data = await response.json();
      if(!response.ok) throw new Error(data.detail ? JSON.stringify(data.detail) : "Could not get recommendations.");
      setCrops(data.recommendations || []); setNotice(data.notice || "");
    } catch(err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Check that the backend is running.");
    } finally { setBusy(false); }
  }

  return <main className="shell">
    <header className="topbar"><div className="brand">🌾 KisanSetu AI</div><span className="badge">FARM DECISION SUPPORT • PROTOTYPE</span></header>
    <section className="hero">
      <div className="eyebrow">Your pocket agronomist</div>
      <h1>Make your next farming decision with more clarity.</h1>
      <p>Explore crop options using your soil, season, available water, land and budget. Recommendations are explainable and currently use demonstration data.</p>
    </section>
    <div className="grid">
      <section className="panel">
        <h2>Tell us about your farm</h2>
        <p className="muted">No account required for this prototype. Enter the conditions for the plot you want to plan.</p>
        <form onSubmit={submit}>
          <div className="formgrid">
            <div><label htmlFor="soil">Soil type</label><select id="soil" value={form.soil_type} onChange={e=>update("soil_type",e.target.value)}>
              {["alluvial","black","red","laterite","sandy","loamy"].map(x=><option key={x} value={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}</select></div>
            <div><label htmlFor="season">Growing season</label><select id="season" value={form.season} onChange={e=>update("season",e.target.value)}>
              <option value="kharif">Kharif</option><option value="rabi">Rabi</option><option value="zaid">Zaid</option></select></div>
            <div><label htmlFor="land">Land (acres)</label><input id="land" type="number" min="0.1" step="0.1" value={form.land_acres} onChange={e=>update("land_acres",e.target.value)} required /></div>
            <div><label htmlFor="budget">Available budget (₹)</label><input id="budget" type="number" min="1" value={form.budget_inr} onChange={e=>update("budget_inr",e.target.value)} required /></div>
            <div><label htmlFor="water">Irrigation availability</label><select id="water" value={form.irrigation} onChange={e=>update("irrigation",e.target.value)}>
              <option value="rainfed">Rainfed</option><option value="limited">Limited</option><option value="assured">Assured</option></select></div>
            <div><label htmlFor="district">District (optional)</label><input id="district" placeholder="e.g. Gautam Buddha Nagar" value={form.district} onChange={e=>update("district",e.target.value)} /></div>
          </div>
          <div className="actions"><button type="submit" disabled={busy}>{busy?"Evaluating…":"Recommend suitable crops →"}</button><span className="muted">Usually takes a second</span></div>
          {error && <p className="error">{error}</p>}
        </form>
      </section>
      <section className="panel">
        <h2>Crop recommendations</h2>
        <p className="muted">Your top-ranked options will appear here, with the reasons behind each score.</p>
        {!crops.length && !busy && <div className="empty">🌱<br/><br/>Your farm plan starts here.<br/>Enter details and run the recommendation engine.</div>}
        {busy && <div className="empty">Evaluating farm conditions…</div>}
        <div className="results">{crops.map((c,i)=><article className="crop" key={c.crop}>
          <div className="crophead"><h3>{i+1}. {c.crop}</h3><span className="score">{c.score}/100 match</span></div>
          <div className="stats">
            <div className="stat"><small>Estimated cost</small><strong>{money(c.estimated_cost_inr)}</strong></div>
            <div className="stat"><small>Estimated revenue</small><strong>{money(c.estimated_revenue_inr)}</strong></div>
            <div className="stat"><small>Estimated gross margin</small><strong>{money(c.estimated_gross_margin_inr)}</strong></div>
            <div className="stat"><small>Risk / water need</small><strong>{c.risk} / {c.water_need}</strong></div>
          </div>
          <p className="muted"><b>Why:</b> {c.reasons.join("; ")}.</p>
        </article>)}</div>
        {notice && <div className="notice">{notice} Figures are illustrative and must be locally validated.</div>}
      </section>
    </div>
    <p className="muted" style={{marginTop:20}}>KisanSetu AI is a prototype decision-support tool, not a substitute for soil testing or advice from a qualified local agronomist. Never treat estimated revenue as guaranteed income.</p>
  </main>;
}
