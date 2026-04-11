import { useState, useEffect } from "react";
import BeanScanner from "./BeanScanner";

// ── Config (values injected at build time from .env) ─────────────────────────
const MACHINES = [
  // ── Breville / Sage ──────────────────────────────────────────────────────
  { id:"breville_barista_express",        name:"Breville Barista Express",         grindType:"internal",    defaultGrind:"7–9",   portafilterSize:"54mm", maxDial:16,  notes:"Built-in conical burr grinder. Lower number = finer. Start at 8 and adjust 1 click at a time." },
  { id:"breville_barista_express_impress",name:"Breville Barista Express Impress", grindType:"internal",    defaultGrind:"7–9",   portafilterSize:"54mm", maxDial:16,  notes:"Same grinder as Barista Express with assisted tamping. Grind scale is identical — use the same dial settings." },
  { id:"breville_barista_pro",            name:"Breville Barista Pro",             grindType:"internal",    defaultGrind:"12–15", portafilterSize:"54mm", maxDial:30,  notes:"30-step grind dial. Lower = finer. LCD display shows grind setting. Start at 13 and adjust." },
  { id:"breville_barista_touch",          name:"Breville Barista Touch",           grindType:"internal",    defaultGrind:"12–15", portafilterSize:"54mm", maxDial:30,  notes:"Same grinder as Barista Pro. Touchscreen lets you save grind settings per drink profile." },
  { id:"breville_oracle",                 name:"Breville Oracle",                  grindType:"internal",    defaultGrind:"20–25", portafilterSize:"58mm", maxDial:45,  notes:"45-step grind dial, auto-dosing and tamping. 58mm commercial portafilter. Start around 22." },
  { id:"breville_oracle_touch",           name:"Breville Oracle Touch",            grindType:"internal",    defaultGrind:"20–25", portafilterSize:"58mm", maxDial:45,  notes:"Same grinder as Oracle. Touchscreen stores profiles. Grind and tamp are automated." },
  { id:"breville_bambino",                name:"Breville Bambino",                 grindType:"external",    defaultGrind:"Fine",  portafilterSize:"54mm", maxDial:null, notes:"No built-in grinder. Needs a separate burr grinder. Fast 3-second heat-up. Aim for fine espresso grind." },
  { id:"breville_bambino_plus",           name:"Breville Bambino Plus",            grindType:"external",    defaultGrind:"Fine",  portafilterSize:"54mm", maxDial:null, notes:"No built-in grinder. Auto steam wand. Needs a separate burr grinder set to fine espresso." },
  { id:"breville_dual_boiler",            name:"Breville Dual Boiler (BDB)",       grindType:"external",    defaultGrind:"Fine",  portafilterSize:"58mm", maxDial:null, notes:"Prosumer dual boiler with PID and pressure profiling. Pair with a quality 58mm-compatible grinder." },
  // ── De'Longhi ─────────────────────────────────────────────────────────────
  { id:"delonghi_dedica",                 name:"De'Longhi Dedica EC685",           grindType:"pressurized", defaultGrind:"Fine",  portafilterSize:"51mm", maxDial:null, notes:"Pressurized baskets are forgiving on grind. With stock basket, a commercial-fine grind may over-extract — start medium-fine." },
  { id:"delonghi_stilosa",                name:"De'Longhi Stilosa EC230",          grindType:"pressurized", defaultGrind:"Fine",  portafilterSize:"51mm", maxDial:null, notes:"Budget entry-level with pressurized portafilter. Very forgiving on grind size. Pre-ground espresso works fine." },
  { id:"delonghi_specialista",            name:"De'Longhi La Specialista",         grindType:"internal",    defaultGrind:"3–5",   portafilterSize:"51mm", maxDial:8,   notes:"8-setting grind dial. Higher = coarser. Sensor grinding stops at target dose. Start at 4." },
  { id:"delonghi_specialista_arte",       name:"De'Longhi La Specialista Arte",    grindType:"internal",    defaultGrind:"3–5",   portafilterSize:"51mm", maxDial:8,   notes:"Same grinder as La Specialista. Manual microfoam wand. Start grind at 4, adjust by 1." },
  { id:"delonghi_magnifica",              name:"De'Longhi Magnifica Evo",          grindType:"superauto",   defaultGrind:"3–4",   portafilterSize:"N/A",  maxDial:7,   notes:"Super-automatic. Internal grinder 1–7 (1=finest). Adjust grind dial and coffee strength separately." },
  { id:"delonghi_eletta",                 name:"De'Longhi Eletta Explore",         grindType:"superauto",   defaultGrind:"3–4",   portafilterSize:"N/A",  maxDial:7,   notes:"Super-automatic with cold brew function. Grind dial 1–7. Adjust strength and grind together for best results." },
  // ── Gaggia ────────────────────────────────────────────────────────────────
  { id:"gaggia_classic",                  name:"Gaggia Classic Pro / E24",         grindType:"external",    defaultGrind:"Fine",  portafilterSize:"58mm", maxDial:null, notes:"True 9-bar commercial-style machine. Non-pressurized 58mm basket requires precise external grinder. A staple mod platform." },
  // ── Rancilio ──────────────────────────────────────────────────────────────
  { id:"rancilio_silvia",                 name:"Rancilio Silvia",                  grindType:"external",    defaultGrind:"Fine",  portafilterSize:"58mm", maxDial:null, notes:"Single boiler, 58mm commercial portafilter. Needs a quality external grinder. Known for strong steam — popular with experienced home baristas." },
  { id:"rancilio_silvia_pro_x",           name:"Rancilio Silvia Pro X",            grindType:"external",    defaultGrind:"Fine",  portafilterSize:"58mm", maxDial:null, notes:"Dual boiler with dual PID. Can brew and steam simultaneously. Pair with a precision 58mm grinder." },
  // ── Lelit ─────────────────────────────────────────────────────────────────
  { id:"lelit_anna",                      name:"Lelit Anna PL41",                  grindType:"external",    defaultGrind:"Fine",  portafilterSize:"57mm", maxDial:null, notes:"Entry Lelit single boiler. 57mm portafilter (not 58mm — check basket compatibility). Needs external grinder." },
  { id:"lelit_mara_x",                    name:"Lelit MaraX",                      grindType:"external",    defaultGrind:"Fine",  portafilterSize:"58mm", maxDial:null, notes:"Heat-exchanger boiler. Can brew and steam without waiting. Renowned for shot consistency. Needs quality 58mm grinder." },
  { id:"lelit_bianca",                    name:"Lelit Bianca",                     grindType:"external",    defaultGrind:"Fine",  portafilterSize:"58mm", maxDial:null, notes:"Prosumer dual boiler with paddle flow control. Allows pressure profiling. Pair with a top-tier 58mm grinder." },
  // ── Rocket ────────────────────────────────────────────────────────────────
  { id:"rocket_appartamento",             name:"Rocket Appartamento TCA",          grindType:"external",    defaultGrind:"Fine",  portafilterSize:"58mm", maxDial:null, notes:"Compact heat-exchanger with fast steam. Beautiful design. Requires a quality external grinder and cooling flush before shots." },
  // ── La Marzocco ──────────────────────────────────────────────────────────
  { id:"la_marzocco_linea_mini",          name:"La Marzocco Linea Mini",           grindType:"external",    defaultGrind:"Fine",  portafilterSize:"58mm", maxDial:null, notes:"Commercial dual boiler at home scale. Rock-solid temperature stability. Needs a top-tier grinder to match its capability." },
  { id:"la_marzocco_home",                name:"La Marzocco Linea Micra",          grindType:"external",    defaultGrind:"Fine",  portafilterSize:"58mm", maxDial:null, notes:"Compact La Marzocco dual boiler with Bluetooth. Pairs well with high-end grinders. Commercial-grade consistency." },
  // ── La Pavoni ─────────────────────────────────────────────────────────────
  { id:"la_pavoni",                       name:"La Pavoni Europiccola",            grindType:"external",    defaultGrind:"Extra fine", portafilterSize:"51mm", maxDial:null, notes:"Manual lever machine. Grind must be very fine — even finer than pump machines. Extraction pressure is fully manual." },
  // ── Jura ──────────────────────────────────────────────────────────────────
  { id:"jura_e8",                         name:"Jura E8",                          grindType:"superauto",   defaultGrind:"3–4",   portafilterSize:"N/A",  maxDial:6,   notes:"Super-automatic. Grind adjustment 1–6 (1=finest). Adjust via menu. Aroma+ setting pre-moistens grounds for better extraction." },
  { id:"jura_z10",                        name:"Jura Z10",                         grindType:"superauto",   defaultGrind:"3–4",   portafilterSize:"N/A",  maxDial:6,   notes:"Top-tier Jura with cold brew and hot/cold milk. Grind 1–6. Best results at strength 3–4 with grind at 3." },
  // ── Nespresso ─────────────────────────────────────────────────────────────
  { id:"nespresso_original",              name:"Nespresso Originalline",           grindType:"pressurized", defaultGrind:"N/A",   portafilterSize:"N/A",  maxDial:null, notes:"Capsule machine — grind is fixed by the pod. No adjustments needed. Use Nespresso-compatible capsules only." },
  { id:"nespresso_vertuo",                name:"Nespresso Vertuo",                 grindType:"pressurized", defaultGrind:"N/A",   portafilterSize:"N/A",  maxDial:null, notes:"Capsule machine with centrifugal extraction. Grind is fixed. Not compatible with Originalline capsules." },
];

const BEAN_AGE = [
  { id: "fresh",   label: "Fresh (1–2 weeks)",  grindAdj: +1,   doseAdj: 0,   note: "Still degassing — grind coarser, rest a bit longer" },
  { id: "resting", label: "Resting (2–4 weeks)", grindAdj: 0,    doseAdj: 0,   note: "Ideal window — most beans peak here" },
  { id: "older",   label: "Older (1–2 months)",  grindAdj: -0.5, doseAdj: +0.5, note: "Slightly stale — grind finer, dose slightly higher" },
  { id: "stale",   label: "Stale (2+ months)",   grindAdj: -1,   doseAdj: +1,  note: "Grind finer and increase dose to compensate" },
];

const DOSE_STYLES = [
  { id: "ristretto", label: "Ristretto", desc: "~1:1.5 · intense" },
  { id: "espresso",  label: "Espresso",  desc: "~1:2 · classic"   },
  { id: "lungo",     label: "Lungo",     desc: "~1:3 · longer"    },
];

const RATINGS = ["☆☆☆☆☆","★☆☆☆☆","★★☆☆☆","★★★☆☆","★★★★☆","★★★★★"];

const gold = "#c8a96e", bg = "#0f0b08", surface = "#140f09", border = "#2a2118";
const muted = "#8a7355", dim = "#5a4a38", txt = "#e8dcc8", red = "#c87a6d", green = "#6db87a";

const card  = { border:`1px solid ${border}`, borderRadius:"4px", padding:"0.75rem 1rem", cursor:"pointer", transition:"all 0.15s", background:"transparent", textAlign:"left", width:"100%" };
const cardOn = { ...card, background:"#2a1f14", borderColor:gold };
const lbl   = { fontFamily:"'Playfair Display',serif", fontSize:"0.65rem", letterSpacing:"0.18em", textTransform:"uppercase", color:muted, marginBottom:"0.75rem", display:"block" };
const inp   = { width:"100%", background:"#1a140e", border:`1px solid #3a2e22`, color:txt, borderRadius:"4px", padding:"0.75rem 1rem", fontSize:"0.95rem", fontFamily:"'EB Garamond',serif", boxSizing:"border-box", outline:"none" };

function normalizeKey(s) { return (s||"").toLowerCase().replace(/[-\s]+/g,"_"); }

function computeRecipe({ machine, beanInfo, beanAge, doseStyle }) {
  const m = MACHINES.find(x => x.id === machine);
  const a = BEAN_AGE.find(x => x.id === beanAge);
  if (!m || !a || !beanInfo) return null;

  const roastMap  = { light:1, medium_light:0.5, medium:0, medium_dark:-0.5, dark:-1 };
  const processMap = { natural:0.5, washed:0, honey:0.25, anaerobic:0.75 };
  const tempMap   = { light:94, medium_light:93, medium:92, medium_dark:91, dark:90 };

  const roastKey   = normalizeKey(beanInfo.roast);
  const processKey = normalizeKey(beanInfo.process);
  const roastAdj   = roastMap[roastKey]   ?? 0;
  const processAdj = processMap[processKey] ?? 0;
  const originAdj  = beanInfo.grindAdj ?? 0;

  let baseDose = m.portafilterSize === "58mm" ? 18 : m.portafilterSize === "54mm" ? 17 : 15;
  if (doseStyle === "ristretto") baseDose -= 1;
  if (doseStyle === "lungo")     baseDose += 1;

  const dose      = Math.round((baseDose + a.doseAdj) * 2) / 2;
  const yieldRatio = doseStyle === "ristretto" ? 1.5 : doseStyle === "lungo" ? 3 : 2;
  const yieldG    = Math.round(dose * yieldRatio);
  const time      = doseStyle === "ristretto" ? "20–25s" : doseStyle === "lungo" ? "30–38s" : "25–30s";
  const waterTemp = tempMap[roastKey] ?? 92;

  const totalAdj = roastAdj + processAdj + originAdj + a.grindAdj;

  let grindRange = null;
  let grindOverride = null;

  if (m.grindType === "pressurized" && m.defaultGrind === "N/A") {
    grindOverride = "No adjustment needed — grind is set by the capsule.";
  } else if (m.grindType === "superauto") {
    const rm2 = m.defaultGrind.match(/(\d+)[–\-](\d+)/);
    if (rm2 && m.maxDial) {
      const mid2 = (parseInt(rm2[1]) + parseInt(rm2[2])) / 2;
      const adj2 = Math.round(mid2 + totalAdj);
      const c2   = Math.max(1, Math.min(m.maxDial, adj2));
      grindRange = `${Math.max(1,c2-1)}–${Math.min(m.maxDial,c2+1)}`;
    }
  } else if (m.grindType === "internal") {
    const rm = m.defaultGrind.match(/(\d+)[–\-](\d+)/);
    if (rm && m.maxDial) {
      const mid = (parseInt(rm[1]) + parseInt(rm[2])) / 2;
      const adj = Math.round(mid + totalAdj);
      const c   = Math.max(1, Math.min(m.maxDial, adj));
      grindRange = `${Math.max(1,c-1)}–${Math.min(m.maxDial,c+1)}`;
    }
  }

  let grindDesc = totalAdj >= 2 ? "significantly coarser" : totalAdj >= 1 ? "noticeably coarser" : totalAdj >= 0.5 ? "slightly coarser" : totalAdj > -0.5 ? "at baseline" : totalAdj > -1 ? "slightly finer" : totalAdj > -2 ? "noticeably finer" : "significantly finer";

  let puckTip = "Distribute evenly and tamp level with ~30 lbs pressure.";
  if (processKey === "natural" || processKey === "anaerobic") puckTip = "Natural/anaerobic beans distribute unevenly — use a WDT tool or stir the grounds before tamping to prevent channeling.";
  else if (roastKey === "light" || roastKey === "medium_light") puckTip = "Light roasts are dense and resist extraction — ensure an even, firm tamp and consider a finer grind if pulling long.";
  else if (roastKey === "dark") puckTip = "Dark roasts are brittle and extract fast — don't over-tamp. A lighter tamp (~20 lbs) can help avoid bitterness.";

  return { machine:m, dose, yieldG, time, grindRange, grindDesc, grindOverride, waterTemp, puckTip, ageNote:a.note };
}

// ── Tabs ─────────────────────────────────────────────────────────────────────

function TabBar({ tab, setTab }) {
  return (
    <div style={{ display:"flex", borderBottom:`1px solid ${border}`, marginBottom:"2rem" }}>
      {[["recipe","Recipe"],["log","Shot Log"]].map(([id,label]) => (
        <button key={id} onClick={() => setTab(id)} style={{
          flex:1, padding:"0.75rem", background:"transparent", border:"none",
          borderBottom: tab===id ? `2px solid ${gold}` : "2px solid transparent",
          color: tab===id ? gold : muted, fontFamily:"'Playfair Display',serif",
          fontSize:"0.8rem", letterSpacing:"0.1em", textTransform:"uppercase", cursor:"pointer",
        }}>{label}</button>
      ))}
    </div>
  );
}

// ── Shot Log ──────────────────────────────────────────────────────────────────

function ShotLog({ log, onDelete }) {
  if (log.length === 0) return (
    <div style={{ textAlign:"center", padding:"3rem 1rem", color:dim, fontSize:"0.9rem" }}>
      No shots logged yet.<br/>
      <span style={{ fontSize:"0.8rem" }}>Pull a recipe and log your results.</span>
    </div>
  );

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:"0.75rem" }}>
      {[...log].reverse().map((entry) => (
        <div key={entry.id} style={{ border:`1px solid ${border}`, borderRadius:"4px", padding:"1rem 1.25rem", background:surface, position:"relative" }}>
          <button onClick={() => onDelete(entry.id)} style={{ position:"absolute", top:"0.75rem", right:"0.75rem", background:"transparent", border:"none", color:dim, cursor:"pointer", fontSize:"0.9rem" }}>✕</button>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"0.5rem", paddingRight:"1.5rem" }}>
            <div>
              <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"0.95rem", color:gold }}>{entry.roaster} {entry.bean}</div>
              <div style={{ fontSize:"0.72rem", color:dim, marginTop:"0.1rem" }}>{entry.machine} · {entry.date}</div>
            </div>
            <div style={{ fontSize:"1rem", letterSpacing:"0.05em" }}>{RATINGS[entry.rating]}</div>
          </div>
          <div style={{ display:"flex", gap:"1.25rem", marginBottom: entry.notes ? "0.5rem" : 0 }}>
            {[["Dose", entry.dose+"g"], ["Yield", entry.yield+"g"], ["Grind", entry.grind], ["Temp", entry.temp+"°C"]].map(([k,v]) => (
              <div key={k}>
                <div style={{ fontSize:"0.55rem", color:dim, letterSpacing:"0.1em", textTransform:"uppercase" }}>{k}</div>
                <div style={{ fontSize:"0.85rem", color:txt }}>{v}</div>
              </div>
            ))}
          </div>
          {entry.notes && <div style={{ fontSize:"0.8rem", color:muted, fontStyle:"italic", borderTop:`1px solid ${border}`, paddingTop:"0.5rem" }}>{entry.notes}</div>}
        </div>
      ))}
    </div>
  );
}

// ── Log Modal ─────────────────────────────────────────────────────────────────

function LogModal({ rec, beanInfo, onSave, onClose }) {
  const [rating, setRating] = useState(3);
  const [notes, setNotes]   = useState("");

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.8)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100, padding:"1rem" }}>
      <div style={{ background:"#1a140e", border:`1px solid ${border}`, borderRadius:"6px", padding:"1.75rem", width:"100%", maxWidth:"420px" }}>
        <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"1.05rem", color:gold, marginBottom:"0.25rem" }}>Log This Shot</div>
        <div style={{ fontSize:"0.75rem", color:dim, marginBottom:"1.5rem" }}>{beanInfo.roasterName} {beanInfo.beanName}</div>

        <div style={{ marginBottom:"1.25rem" }}>
          <span style={lbl}>Rating</span>
          <div style={{ display:"flex", gap:"0.5rem" }}>
            {[1,2,3,4,5].map(n => (
              <button key={n} onClick={() => setRating(n)} style={{
                flex:1, padding:"0.5rem 0", background: rating===n ? "#2a1f14" : "transparent",
                border:`1px solid ${rating===n ? gold : border}`, borderRadius:"4px",
                color: rating===n ? gold : dim, cursor:"pointer", fontSize:"1rem",
              }}>{"★".repeat(n)}</button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom:"1.5rem" }}>
          <span style={lbl}>Notes (optional)</span>
          <textarea value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Too bitter, pulled at 9 on the dial, try coarser next time…"
            style={{ ...inp, height:"80px", resize:"vertical", lineHeight:1.5 }} />
        </div>

        <div style={{ display:"flex", gap:"0.75rem" }}>
          <button onClick={onClose} style={{ flex:1, padding:"0.75rem", background:"transparent", border:`1px solid ${border}`, borderRadius:"4px", color:muted, cursor:"pointer", fontFamily:"'EB Garamond',serif", fontSize:"0.9rem" }}>Cancel</button>
          <button onClick={() => onSave(rating, notes)} style={{ flex:2, padding:"0.75rem", background:gold, border:"none", borderRadius:"4px", color:bg, cursor:"pointer", fontFamily:"'Playfair Display',serif", fontSize:"0.9rem", letterSpacing:"0.06em" }}>Save Shot</button>
        </div>
        <div style={{ marginTop:"3rem", paddingTop:"1.5rem", borderTop:`1px solid ${border}`, textAlign:"center" }}>
          <div style={{ fontSize:"0.7rem", color:dim, lineHeight:1.8 }}>
            Espresso Coach is free to use. No account, no tracking, no ads.<br />
            Bean data is AI-generated and may not reflect current or seasonal offerings.<br />
            <a href="/privacy" style={{ color:dim, textDecoration:"underline" }}>Privacy Policy</a>
            {" · "}
            <a href="mailto:hello@espressocoach.app" style={{ color:dim, textDecoration:"underline" }}>Contact</a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────

export default function App() {
  const [tab, setTab]             = useState("recipe");
  const [machine, setMachine]     = useState(() => { try { return localStorage.getItem("dial_machine") || ""; } catch { return ""; } });
  const [beanQuery, setBeanQuery] = useState("");
  const [beanAge, setBeanAge]     = useState("");
  const [doseStyle, setDoseStyle] = useState("espresso");
  const [beanInfo, setBeanInfo]   = useState(null);
  const [lookupStatus, setLS]     = useState("idle");
  const [lookupError, setLE]      = useState("");
  const [showResult, setShowR]    = useState(false);
  const [recentBeans, setRecent]  = useState(() => { try { return JSON.parse(localStorage.getItem("dial_recent") || "[]"); } catch { return []; } });
  const [shotLog, setShotLog]     = useState(() => { try { return JSON.parse(localStorage.getItem("dial_log") || "[]"); } catch { return []; } });
  const [showLogModal, setShowLM] = useState(false);
  const canLookup = beanQuery.trim().length > 3;
  const canSubmit = machine && beanInfo && beanAge;
  const rec = showResult ? computeRecipe({ machine, beanInfo, beanAge, doseStyle }) : null;

  function saveMachine(id) {
    setMachine(id);
    try { localStorage.setItem("dial_machine", id); } catch {}
    setShowR(false);
  }

  function addRecent(info) {
    const entry = { roasterName: info.roasterName, beanName: info.beanName, roast: info.roast, process: info.process };
    setRecent(prev => {
      const filtered = prev.filter(b => !(b.roasterName === entry.roasterName && b.beanName === entry.beanName));
      const next = [entry, ...filtered].slice(0, 5);
      try { localStorage.setItem("dial_recent", JSON.stringify(next)); } catch {}
      return next;
    });
  }

  function saveShot(rating, notes) {
    const entry = {
      id: Date.now(),
      roaster: beanInfo.roasterName,
      bean: beanInfo.beanName,
      machine: MACHINES.find(m => m.id === machine)?.name || machine,
      dose: rec.dose,
      yield: rec.yieldG,
      grind: rec.grindRange || rec.grindDesc,
      temp: rec.waterTemp,
      rating,
      notes,
      date: new Date().toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" }),
    };
    setShotLog(prev => {
      const next = [...prev, entry];
      try { localStorage.setItem("dial_log", JSON.stringify(next)); } catch {}
      return next;
    });
    setShowLM(false);
  }

  function deleteShot(id) {
    setShotLog(prev => {
      const next = prev.filter(e => e.id !== id);
      try { localStorage.setItem("dial_log", JSON.stringify(next)); } catch {}
      return next;
    });
  }

  async function handleLookup(query) {
    const q = query || beanQuery;
    setLS("loading"); setBeanInfo(null); setShowR(false); setLE("");
    try {
      const res = await fetch("/api/lookup-bean", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      const parsed = await res.json();
      if (parsed.error) throw new Error(parsed.error);
      setBeanInfo(parsed);
      addRecent(parsed);
      setLS("done");
    } catch(e) {
      setLS("error"); setLE(`Error: ${e.message}`);
    }
  }

  return (
    <div style={{ minHeight:"100vh", background:bg, color:txt, fontFamily:"'EB Garamond',Georgia,serif", padding:"2rem 1rem 4rem" }}>
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        select option{background:#1a140e}
        input::placeholder,textarea::placeholder{color:#4a3a28}
        input:focus,textarea:focus,select:focus{border-color:#5a4a38!important}
        textarea{font-family:'EB Garamond',serif}
      `}</style>

      {showLogModal && rec && beanInfo && <LogModal rec={rec} beanInfo={beanInfo} onSave={saveShot} onClose={() => setShowLM(false)} />}

      {/* Header */}
      <div style={{ textAlign:"center", marginBottom:"2.5rem" }}>
        <div style={{ fontSize:"1.5rem", marginBottom:"0.5rem" }}>☕</div>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:"clamp(1.8rem,5vw,2.8rem)", fontWeight:600, letterSpacing:"0.04em", color:txt, margin:0, lineHeight:1.15 }}>Dial It In</h1>
        <p style={{ color:muted, fontSize:"0.85rem", marginTop:"0.5rem", letterSpacing:"0.08em" }}>espresso recipe calculator</p>
        <div style={{ width:"40px", height:"1px", background:gold, margin:"1rem auto 0" }} />
        <div style={{ marginTop:"0.75rem", display:"flex", justifyContent:"center" }}>
          <span style={{ fontSize:"0.65rem", letterSpacing:"0.1em", textTransform:"uppercase", color:dim, border:`1px solid ${border}`, borderRadius:"2px", padding:"0.2rem 0.6rem" }}>
            Free · No account needed
          </span>
        </div>
      </div>

      <div style={{ maxWidth:"560px", margin:"0 auto" }}>
        <TabBar tab={tab} setTab={setTab} />

        {/* ── SHOT LOG TAB ── */}
        {tab === "log" && <ShotLog log={shotLog} onDelete={deleteShot} />}

        {/* ── RECIPE TAB ── */}
        {tab === "recipe" && <>

          {/* Machine */}
          <div style={{ marginBottom:"2rem" }}>
            <span style={lbl}>Your Espresso Machine</span>
            <select value={machine} onChange={e => saveMachine(e.target.value)}
              style={{ ...inp, appearance:"none", cursor:"pointer", color: machine ? txt : dim }}>
              <option value="">Select your machine…</option>
              <optgroup label="── Breville / Sage ──────────">
                {MACHINES.filter(m=>m.id.startsWith("breville")).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
              <optgroup label="── De'Longhi ────────────────">
                {MACHINES.filter(m=>m.id.startsWith("delonghi")).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
              <optgroup label="── Gaggia ───────────────────">
                {MACHINES.filter(m=>m.id.startsWith("gaggia")).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
              <optgroup label="── Rancilio ─────────────────">
                {MACHINES.filter(m=>m.id.startsWith("rancilio")).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
              <optgroup label="── Lelit ────────────────────">
                {MACHINES.filter(m=>m.id.startsWith("lelit")).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
              <optgroup label="── Rocket ───────────────────">
                {MACHINES.filter(m=>m.id.startsWith("rocket")).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
              <optgroup label="── La Marzocco ──────────────">
                {MACHINES.filter(m=>m.id.startsWith("la_marzocco")).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
              <optgroup label="── La Pavoni ────────────────">
                {MACHINES.filter(m=>m.id.startsWith("la_pavoni")).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
              <optgroup label="── Jura ─────────────────────">
                {MACHINES.filter(m=>m.id.startsWith("jura")).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
              <optgroup label="── Nespresso ────────────────">
                {MACHINES.filter(m=>m.id.startsWith("nespresso")).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
              </optgroup>
            </select>
            {machine && (() => {
              const m = MACHINES.find(x=>x.id===machine);
              return (<div style={{ marginTop:"0.6rem" }}>
                <div style={{ fontSize:"0.7rem", color:dim, marginBottom:"0.3rem" }}>✓ Saved for next time</div>
                {m && <div style={{ fontSize:"0.8rem", color:muted, background:"#1a140e", border:`1px solid ${border}`, borderRadius:"3px", padding:"0.6rem 0.8rem", lineHeight:1.6 }}>
                  <span style={{ color: m.grindType==="internal" ? green : m.grindType==="external" ? gold : m.grindType==="superauto" ? "#a0c4d8" : muted, fontSize:"0.65rem", letterSpacing:"0.08em", textTransform:"uppercase", marginRight:"0.4rem" }}>
                    {m.grindType==="internal"?"Built-in grinder":m.grindType==="external"?"External grinder required":m.grindType==="superauto"?"Super-automatic":"Pressurized basket"}
                  </span>
                  · {m.portafilterSize !== "N/A" ? m.portafilterSize+" portafilter · " : ""}{m.notes}
                </div>}
              </div>);
            })()}
          </div>

          {/* Bean Scanner */}
          <div style={{ marginBottom:"2rem" }}>
            <span style={lbl}>Scan Your Bag</span>
            <BeanScanner onBeanFound={(data) => {
              setBeanInfo({
                roasterName: data.roaster,
                beanName: data.name,
                origin: data.origin,
                process: data.process,
                roast: data.roastLevel,
                tasteNotes: data.tastingNotes,
                confidence: data.confidence,
              });
              addRecent({
                roasterName: data.roaster,
                beanName: data.name,
                roast: data.roastLevel,
                process: data.process,
              });
              setLS("done");
            }} />
          </div>

          {/* Bean Lookup */}
          <div style={{ marginBottom:"2rem" }}>
            <span style={lbl}>Bean — Roaster & Name</span>
            <div style={{ display:"flex", gap:"0.5rem" }}>
              <input value={beanQuery}
                onChange={e => { setBeanQuery(e.target.value); setBeanInfo(null); setLS("idle"); setShowR(false); }}
                onKeyDown={e => e.key==="Enter" && canLookup && handleLookup()}
                placeholder="e.g. Go Get Em Tiger Worka Chelba"
                style={{ ...inp, flex:1 }} />
              <button onClick={() => handleLookup()} disabled={!canLookup || lookupStatus==="loading"}
                style={{ background: canLookup ? gold : "#2a2118", color: canLookup ? bg : dim, border:"none", borderRadius:"4px", padding:"0 1.25rem", fontFamily:"'Playfair Display',serif", fontSize:"0.85rem", cursor: canLookup ? "pointer" : "not-allowed", whiteSpace:"nowrap" }}>
                {lookupStatus==="loading"
                  ? <span style={{ display:"inline-block", width:"14px", height:"14px", border:`2px solid ${bg}`, borderTopColor:"transparent", borderRadius:"50%", animation:"spin 0.7s linear infinite" }} />
                  : "Look Up →"}
              </button>
            </div>

            {/* Recent beans */}
            {recentBeans.length > 0 && lookupStatus !== "done" && (
              <div style={{ marginTop:"0.6rem" }}>
                <div style={{ fontSize:"0.6rem", color:dim, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:"0.4rem" }}>Recent</div>
                <div style={{ display:"flex", gap:"0.4rem", flexWrap:"wrap" }}>
                  {recentBeans.map(b => (
                    <button key={b.roasterName+b.beanName} onClick={() => { const q=`${b.roasterName} ${b.beanName}`; setBeanQuery(q); handleLookup(q); }}
                      style={{ fontSize:"0.75rem", border:`1px solid ${border}`, borderRadius:"2px", padding:"0.2rem 0.6rem", color:muted, background:"transparent", cursor:"pointer" }}>
                      {b.roasterName} {b.beanName}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bean result card */}
            {lookupStatus==="done" && beanInfo && (
              <div style={{ marginTop:"0.75rem", border:`1px solid #3a2e22`, borderRadius:"4px", padding:"1rem 1.25rem", background:"#1a140e", animation:"fadeIn 0.3s ease" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"0.6rem" }}>
                  <div>
                    <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"1rem", color:gold }}>{beanInfo.roasterName}</div>
                    <div style={{ fontSize:"0.9rem", color:txt, marginTop:"0.1rem" }}>{beanInfo.beanName}</div>
                  </div>
                  <div style={{ fontSize:"0.6rem", letterSpacing:"0.1em", textTransform:"uppercase", padding:"0.2rem 0.5rem", borderRadius:"2px", border:`1px solid`,
                    color: beanInfo.confidence==="high" ? green : beanInfo.confidence==="medium" ? gold : red,
                    borderColor: beanInfo.confidence==="high" ? green : beanInfo.confidence==="medium" ? gold : red }}>
                    {beanInfo.confidence} confidence
                  </div>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0.5rem", marginBottom:"0.75rem" }}>
                  {[["Origin",beanInfo.origin],["Process",beanInfo.process],["Roast",beanInfo.roast?.replace(/_/g,"-")]].map(([k,v]) => (
                    <div key={k}>
                      <div style={{ fontSize:"0.58rem", color:dim, letterSpacing:"0.1em", textTransform:"uppercase" }}>{k}</div>
                      <div style={{ fontSize:"0.85rem", color:txt, marginTop:"0.2rem", textTransform:"capitalize" }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display:"flex", gap:"0.4rem", flexWrap:"wrap", marginBottom:"0.6rem" }}>
                  {beanInfo.tasteNotes?.map(n => (
                    <span key={n} style={{ fontSize:"0.75rem", border:`1px solid ${border}`, borderRadius:"2px", padding:"0.15rem 0.45rem", color:muted }}>{n}</span>
                  ))}
                </div>
                {beanInfo.espressoNotes && <div style={{ fontSize:"0.8rem", color:muted, fontStyle:"italic", borderTop:`1px solid ${border}`, paddingTop:"0.6rem" }}>{beanInfo.espressoNotes}</div>}
                {beanInfo.confidenceNote && <div style={{ fontSize:"0.72rem", color:dim, marginTop:"0.4rem" }}>ℹ {beanInfo.confidenceNote}</div>}
                {beanInfo.confidence !== "high" && (
                  <div style={{ fontSize:"0.7rem", color:dim, marginTop:"0.5rem", borderTop:`1px solid ${border}`, paddingTop:"0.5rem" }}>
                    Verify origin, process, and roast level against your bag label before dialing in.
                  </div>
                )}
              </div>
            )}
            {lookupStatus==="error" && <div style={{ marginTop:"0.5rem", fontSize:"0.8rem", color:red }}>{lookupError}</div>}
          </div>

          {/* Bean Age */}
          <div style={{ marginBottom:"2rem" }}>
            <span style={lbl}>How Fresh Are Your Beans?</span>
            <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem" }}>
              {BEAN_AGE.map(a => (
                <button key={a.id} onClick={() => { setBeanAge(a.id); setShowR(false); }} style={beanAge===a.id ? cardOn : card}>
                  <div style={{ fontSize:"0.9rem", color: beanAge===a.id ? gold : txt }}>{a.label}</div>
                  <div style={{ fontSize:"0.75rem", color:dim, marginTop:"0.2rem" }}>{a.note}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Shot Style */}
          <div style={{ marginBottom:"2rem" }}>
            <span style={lbl}>Shot Style</span>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.5rem" }}>
              {DOSE_STYLES.map(s => (
                <button key={s.id} onClick={() => { setDoseStyle(s.id); setShowR(false); }} style={doseStyle===s.id ? {...cardOn,textAlign:"center"} : {...card,textAlign:"center"}}>
                  <div style={{ fontSize:"0.9rem", color: doseStyle===s.id ? gold : txt, fontWeight:500 }}>{s.label}</div>
                  <div style={{ fontSize:"0.7rem", color:dim, marginTop:"0.2rem" }}>{s.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button disabled={!canSubmit} onClick={() => setShowR(true)} style={{
            width:"100%", padding:"1rem", background: canSubmit ? gold : "#2a2118",
            color: canSubmit ? bg : dim, border:"none", borderRadius:"4px",
            fontFamily:"'Playfair Display',serif", fontSize:"1rem", letterSpacing:"0.1em",
            cursor: canSubmit ? "pointer" : "not-allowed", transition:"all 0.2s", marginBottom:"2rem",
          }}>
            {!machine ? "Select a machine to continue" : !beanInfo ? "Look up your beans first" : !beanAge ? "Select bean freshness" : "Get My Recipe →"}
          </button>

          {/* Result */}
          {showResult && rec && beanInfo && (
            <div style={{ border:`1px solid ${gold}`, borderRadius:"4px", padding:"2rem", background:surface, animation:"fadeIn 0.4s ease" }}>
              <div style={{ textAlign:"center", marginBottom:"1.75rem" }}>
                <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"1.1rem", color:gold, letterSpacing:"0.08em" }}>Your Recipe</div>
                <div style={{ fontSize:"0.75rem", color:dim, marginTop:"0.25rem" }}>{rec.machine.name} · {beanInfo.roasterName} {beanInfo.beanName}</div>
              </div>

              {/* Big numbers */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"0.75rem", marginBottom:"1.75rem", textAlign:"center" }}>
                {[[`${rec.dose}g`,"Dose"],[`${rec.yieldG}g`,"Yield"],[rec.time,"Pull Time"],[`${rec.waterTemp}°C`,"Water Temp"]].map(([val,label]) => (
                  <div key={label}>
                    <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"1.6rem", color: label==="Water Temp" ? "#a0c4d8" : txt, lineHeight:1 }}>{val}</div>
                    <div style={{ fontSize:"0.55rem", color:muted, letterSpacing:"0.1em", textTransform:"uppercase", marginTop:"0.4rem" }}>{label}</div>
                  </div>
                ))}
              </div>

              {/* Grind */}
              <div style={{ borderTop:`1px solid ${border}`, paddingTop:"1.25rem", marginBottom:"1.25rem" }}>
                <div style={{ fontSize:"0.6rem", color:muted, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:"0.75rem" }}>Grind Setting</div>
                {rec.grindOverride ? (
                  <div style={{ color:muted, fontSize:"0.9rem" }}>{rec.grindOverride}</div>
                ) : rec.grindRange ? (
                  <div style={{ display:"flex", alignItems:"baseline", gap:"0.75rem", flexWrap:"wrap" }}>
                    <div style={{ fontFamily:"'Playfair Display',serif", fontSize:"2.8rem", color:gold, lineHeight:1 }}>{rec.grindRange}</div>
                    <div>
                      <div style={{ fontSize:"0.8rem", color:txt }}>on the dial</div>
                      <div style={{ fontSize:"0.75rem", color:dim, marginTop:"0.1rem" }}>{rec.grindDesc} · baseline {rec.machine.defaultGrind}</div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div style={{ color:gold, fontSize:"1rem", marginBottom:"0.3rem" }}>{rec.grindDesc} than your espresso baseline</div>
                    <div style={{ fontSize:"0.8rem", color:dim }}>No dial reference — use your grinder's espresso range as starting point.</div>
                  </div>
                )}
                {!rec.grindOverride && <div style={{ fontSize:"0.72rem", color:dim, marginTop:"0.6rem" }}>
                  {rec.grindRange ? "Start in the middle of this range and adjust 1 step at a time." : "Adjust by half-turns or single clicks depending on your grinder."}
                </div>}
              </div>

              {/* Puck prep */}
              <div style={{ borderTop:`1px solid ${border}`, paddingTop:"1.25rem", marginBottom:"1.25rem" }}>
                <div style={{ fontSize:"0.6rem", color:muted, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:"0.4rem" }}>Puck Prep</div>
                <div style={{ fontSize:"0.85rem", color:"#a09080", lineHeight:1.6 }}>{rec.puckTip}</div>
              </div>

              {/* Taste notes */}
              {beanInfo.tasteNotes?.length > 0 && (
                <div style={{ borderTop:`1px solid ${border}`, paddingTop:"1.25rem", marginBottom:"1.25rem" }}>
                  <div style={{ fontSize:"0.6rem", color:muted, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:"0.5rem" }}>What to Taste For</div>
                  <div style={{ color:"#a09080", fontSize:"0.88rem", fontStyle:"italic" }}>{beanInfo.tasteNotes.join(", ")}</div>
                </div>
              )}

              {/* Bean notes */}
              {beanInfo.espressoNotes && (
                <div style={{ borderTop:`1px solid ${border}`, paddingTop:"1.25rem", marginBottom:"1.25rem" }}>
                  <div style={{ fontSize:"0.6rem", color:muted, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:"0.4rem" }}>Bean-Specific Notes</div>
                  <div style={{ fontSize:"0.85rem", color:"#a09080", fontStyle:"italic", lineHeight:1.6 }}>{beanInfo.espressoNotes}</div>
                </div>
              )}

              {/* Freshness */}
              {rec.ageNote && (
                <div style={{ background:"#1e1610", border:`1px solid ${border}`, borderRadius:"3px", padding:"0.75rem 1rem", fontSize:"0.82rem", color:muted, marginBottom:"1.25rem" }}>
                  <span style={{ color:gold }}>↗ Freshness: </span>{rec.ageNote}
                </div>
              )}

              {/* Dialing tips */}
              <div style={{ padding:"1rem", background:"#1a140e", borderRadius:"3px", marginBottom:"1.25rem" }}>
                <div style={{ fontSize:"0.6rem", color:dim, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:"0.5rem" }}>Dialing-In Tips</div>
                <div style={{ fontSize:"0.8rem", color:dim, lineHeight:1.8 }}>
                  Pulling <span style={{ color:muted }}>too fast / watery</span> → grind finer or dose +0.5g<br />
                  Pulling <span style={{ color:muted }}>too slow / bitter</span> → grind coarser or dose −0.5g<br />
                  Adjust one variable at a time, 2–3 shots before changing again
                </div>
              </div>

              {/* Disclaimer */}
              <div style={{ fontSize:"0.72rem", color:dim, lineHeight:1.6, borderTop:`1px solid ${border}`, paddingTop:"1rem", marginBottom:"1.25rem" }}>
                <span style={{ color:"#5a4a38" }}>ℹ </span>
                Recipes are starting-point suggestions based on general espresso principles. Results vary by grinder calibration, water quality, tamping pressure, and bean freshness. Always verify roast and process details against your roaster's label — especially for small-batch or seasonal offerings. Espresso Coach is not responsible for outcomes from following these recommendations.
              </div>

              {/* Log shot */}
              <button onClick={() => setShowLM(true)} style={{
                width:"100%", padding:"0.85rem", background:"transparent",
                border:`1px solid ${border}`, borderRadius:"4px",
                color:muted, cursor:"pointer", fontFamily:"'Playfair Display',serif",
                fontSize:"0.85rem", letterSpacing:"0.08em", transition:"all 0.15s",
              }}>
                + Log This Shot
              </button>
            </div>
          )}
        </>}

        {/* Footer */}
        <div style={{ marginTop:"3rem", paddingTop:"1.5rem", borderTop:`1px solid ${border}`, textAlign:"center" }}>
          <div style={{ fontSize:"0.7rem", color:dim, lineHeight:1.8 }}>
            Espresso Coach is free to use. No account, no tracking, no ads.<br />
            Bean data is AI-generated and may not reflect current or seasonal offerings.<br />
            <a href="/privacy" style={{ color:dim, textDecoration:"underline" }}>Privacy Policy</a>
            {" · "}
            <a href="mailto:hello@espressocoach.app" style={{ color:dim, textDecoration:"underline" }}>Contact</a>
          </div>
        </div>
      </div>
    </div>
  );
}
