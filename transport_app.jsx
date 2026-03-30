import { useState, useEffect, useRef } from "react";
import {
  MapPin, Search, Bus, Clock, Star, Bell, User, ArrowRight,
  ChevronRight, Navigation, CreditCard, Moon, Sun, Train,
  Shield, Globe, Heart, Home, Map, Ticket, Settings, LogOut,
  Check, X, ChevronLeft, Zap, AlertCircle, Wifi, Battery,
  Plus, Minus, RefreshCw, Filter, ArrowLeft
} from "lucide-react";

const FONT = `@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');`;

const mockRoutes = [
  { id: 1, from: "Rīgas Centrālā stacija", to: "Jūrmala", time: "08:45", duration: "42 min", changes: 0, type: "train", price: "2.50", line: "Pierīgas vilciens", stops: 8, delay: 0 },
  { id: 2, from: "Rīgas Centrālā stacija", to: "Jūrmala", time: "09:00", duration: "38 min", changes: 1, type: "bus", price: "1.80", line: "A1 → 36", stops: 12, delay: 3 },
  { id: 3, from: "Rīgas Centrālā stacija", to: "Jūrmala", time: "09:15", duration: "55 min", changes: 0, type: "tram", price: "1.20", line: "5 → 1", stops: 18, delay: 0 },
];

const mockFavorites = [
  { id: 1, from: "Māja", to: "Darbs", icon: "🏠", time: "7 min" },
  { id: 2, from: "Darbs", to: "Veikals", icon: "🛒", time: "12 min" },
  { id: 3, from: "Māja", to: "Sporta zāle", icon: "💪", time: "9 min" },
];

const mockStops = [
  { id: 1, name: "Brīvības iela", distance: "85m", lines: ["5", "9", "14"], next: "2 min" },
  { id: 2, name: "Valdemāra iela", distance: "210m", lines: ["3", "11"], next: "5 min" },
  { id: 3, name: "Centrālā stacija", distance: "450m", lines: ["A1", "22", "B5", "36"], next: "1 min" },
];

const mockNotifications = [
  { id: 1, type: "delay", text: "Maršruts 5 kavējas par 8 minūtēm", time: "2 min atpakaļ", read: false },
  { id: 2, type: "info", text: "Jūsu biļete ir apstiprināta", time: "15 min atpakaļ", read: false },
  { id: 3, type: "alert", text: "Slēgta stacija: Esplanāde", time: "1 st atpakaļ", read: true },
];

const mockHistory = [
  { from: "Māja", to: "Universitāte", date: "Vakar, 08:22", price: "1.80", type: "bus" },
  { from: "Universitāte", to: "Veikals", date: "Vakar, 17:05", price: "1.20", type: "tram" },
  { from: "Māja", to: "Lidosta", date: "27. marts, 06:10", price: "2.50", type: "train" },
];

const styles = `
  ${FONT}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #F4F6FB;
    --surface: #FFFFFF;
    --surface2: #EEF1F8;
    --border: #E2E6F0;
    --text: #0F172A;
    --text2: #64748B;
    --text3: #94A3B8;
    --accent: #00C896;
    --accent2: #0066FF;
    --accent-bg: rgba(0,200,150,0.1);
    --accent2-bg: rgba(0,102,255,0.1);
    --danger: #FF4757;
    --warn: #FFB800;
    --shadow: 0 4px 20px rgba(0,0,0,0.06);
    --shadow-lg: 0 8px 40px rgba(0,0,0,0.1);
    --radius: 16px;
    --radius-sm: 10px;
  }
  .dark {
    --bg: #080F1E;
    --surface: #0F1A2E;
    --surface2: #172033;
    --border: #1E2D45;
    --text: #F0F4FF;
    --text2: #8899BB;
    --text3: #4A5D7A;
    --accent: #00D9A3;
    --accent2: #4D8FFF;
    --accent-bg: rgba(0,217,163,0.12);
    --accent2-bg: rgba(77,143,255,0.12);
    --shadow: 0 4px 20px rgba(0,0,0,0.3);
    --shadow-lg: 0 8px 40px rgba(0,0,0,0.5);
  }
  body, #root { background: var(--bg); font-family: 'Outfit', sans-serif; color: var(--text); min-height: 100vh; }
  .app { max-width: 430px; margin: 0 auto; min-height: 100vh; display: flex; flex-direction: column; position: relative; overflow: hidden; }
  .screen { flex: 1; overflow-y: auto; padding-bottom: 80px; scrollbar-width: none; }
  .screen::-webkit-scrollbar { display: none; }
  /* Animations */
  @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .5; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
  @keyframes dotPulse { 0%,100% { transform: scale(1); opacity:1; } 50% { transform: scale(1.5); opacity:.6; } }
  @keyframes trainMove { 0% { left: 5%; } 100% { left: 80%; } }
  .fade-up { animation: fadeUp 0.4s ease forwards; }
  .stagger-1 { animation-delay: 0.05s; opacity: 0; }
  .stagger-2 { animation-delay: 0.1s; opacity: 0; }
  .stagger-3 { animation-delay: 0.15s; opacity: 0; }
  .stagger-4 { animation-delay: 0.2s; opacity: 0; }
  .stagger-5 { animation-delay: 0.25s; opacity: 0; }
`;

function TypeBadge({ type }) {
  const map = { train: { icon: "🚂", color: "#0066FF", bg: "rgba(0,102,255,0.1)" }, bus: { icon: "🚌", color: "#FF6B2B", bg: "rgba(255,107,43,0.1)" }, tram: { icon: "🚋", color: "#00C896", bg: "rgba(0,200,150,0.1)" } };
  const t = map[type] || map.bus;
  return <span style={{ background: t.bg, color: t.color, padding: "3px 8px", borderRadius: 6, fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>{t.icon} {type.charAt(0).toUpperCase() + type.slice(1)}</span>;
}

// ─── LANDING ──────────────────────────────────────────────────────────────────
function LandingPage({ onGetStarted, dark, setDark }) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", flexDirection: "column" }}>
      <style>{styles}</style>
      {/* Header */}
      <div style={{ padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🚌</div>
          <span style={{ fontWeight: 800, fontSize: 18, color: "var(--text)" }}>TransitGo</span>
        </div>
        <button onClick={() => setDark(!dark)} style={{ width: 36, height: 36, borderRadius: 10, border: "1.5px solid var(--border)", background: "var(--surface)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text2)" }}>
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      {/* Hero */}
      <div style={{ padding: "40px 24px 0", flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Animated bus track */}
        <div style={{ position: "relative", height: 80, marginBottom: 32 }}>
          <div style={{ position: "absolute", bottom: 20, left: 0, right: 0, height: 3, background: "var(--border)", borderRadius: 99 }} />
          <div style={{ position: "absolute", bottom: 22, left: "15%", width: 8, height: 8, borderRadius: "50%", background: "var(--accent)" }} />
          <div style={{ position: "absolute", bottom: 22, left: "50%", width: 8, height: 8, borderRadius: "50%", background: "var(--accent2)" }} />
          <div style={{ position: "absolute", bottom: 22, left: "80%", width: 8, height: 8, borderRadius: "50%", background: "var(--accent)" }} />
          <div style={{ position: "absolute", bottom: 18, fontSize: 28, animation: "trainMove 3s ease-in-out infinite alternate" }}>🚌</div>
        </div>

        <div className="fade-up">
          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--accent)", textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Sabiedriskais transports</div>
          <h1 style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1, color: "var(--text)", marginBottom: 16 }}>
            Ceļo gudri.<br />
            <span style={{ color: "var(--accent)" }}>Vienmēr laikā.</span>
          </h1>
          <p style={{ fontSize: 16, color: "var(--text2)", lineHeight: 1.6, marginBottom: 32 }}>
            Reāllaika maršruti, biļetes un GPS izsekošana — viss vienā lietotnē.
          </p>
        </div>

        {/* Features */}
        {[
          { icon: "📍", label: "GPS izsekošana", desc: "Reāllaika transporta atrašanās vieta" },
          { icon: "🎫", label: "Digitālās biļetes", desc: "Pērc un glabā biļetes telefonā" },
          { icon: "🔔", label: "Kavējumu brīdinājumi", desc: "Saņem paziņojumus par izmaiņām" },
        ].map((f, i) => (
          <div key={i} className={`fade-up stagger-${i + 2}`} style={{ display: "flex", gap: 14, alignItems: "center", padding: "14px 16px", background: "var(--surface)", borderRadius: "var(--radius-sm)", marginBottom: 10, border: "1.5px solid var(--border)" }}>
            <span style={{ fontSize: 24 }}>{f.icon}</span>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{f.label}</div>
              <div style={{ fontSize: 13, color: "var(--text2)" }}>{f.desc}</div>
            </div>
          </div>
        ))}

        <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 10, paddingBottom: 40 }}>
          <button onClick={() => onGetStarted("auth")} style={{ width: "100%", padding: "16px", background: "var(--accent)", border: "none", borderRadius: "var(--radius)", color: "#000", fontWeight: 700, fontSize: 16, cursor: "pointer", fontFamily: "Outfit" }}>
            Sākt lietot → 
          </button>
          <button onClick={() => onGetStarted("dashboard")} style={{ width: "100%", padding: "14px", background: "transparent", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text2)", fontWeight: 500, fontSize: 14, cursor: "pointer", fontFamily: "Outfit" }}>
            Turpināt bez reģistrācijas
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
function AuthPage({ onLogin, onBack, dark, setDark }) {
  const [tab, setTab] = useState("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin({ name: name || "Lietotājs", email }); }, 1200);
  };

  const inputStyle = { width: "100%", padding: "14px 16px", background: "var(--surface2)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--text)", fontSize: 15, fontFamily: "Outfit", outline: "none" };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={onBack} style={{ width: 36, height: 36, borderRadius: 10, border: "1.5px solid var(--border)", background: "var(--surface)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><ChevronLeft size={18} color="var(--text2)" /></button>
        <span style={{ fontWeight: 700, fontSize: 17, color: "var(--text)" }}>{tab === "login" ? "Pierakstīties" : "Reģistrēties"}</span>
      </div>

      <div style={{ padding: "0 24px 40px", flex: 1 }}>
        {/* Tab */}
        <div style={{ display: "flex", background: "var(--surface)", borderRadius: "var(--radius)", padding: 4, marginBottom: 32, border: "1.5px solid var(--border)" }}>
          {["login", "register"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: "10px", borderRadius: 12, border: "none", background: tab === t ? "var(--accent)" : "transparent", color: tab === t ? "#000" : "var(--text2)", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "Outfit", transition: "all .2s" }}>
              {t === "login" ? "Pierakstīties" : "Reģistrēties"}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {tab === "register" && <input style={inputStyle} placeholder="Vārds, Uzvārds" value={name} onChange={e => setName(e.target.value)} />}
          <input style={inputStyle} placeholder="E-pasts" type="email" value={email} onChange={e => setEmail(e.target.value)} />
          <input style={inputStyle} placeholder="Parole" type="password" value={pass} onChange={e => setPass(e.target.value)} />
          {tab === "login" && <div style={{ textAlign: "right" }}><a href="#" style={{ color: "var(--accent)", fontSize: 14, textDecoration: "none" }}>Aizmirsi paroli?</a></div>}
        </div>

        <button onClick={handleSubmit} disabled={loading} style={{ width: "100%", padding: "16px", background: "var(--accent)", border: "none", borderRadius: "var(--radius)", color: "#000", fontWeight: 700, fontSize: 16, cursor: "pointer", fontFamily: "Outfit", marginTop: 24, opacity: loading ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          {loading ? <><div style={{ width: 18, height: 18, border: "2.5px solid #000", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Notiek...</> : (tab === "login" ? "Ieiet →" : "Izveidot kontu →")}
        </button>

        <div style={{ textAlign: "center", margin: "24px 0", color: "var(--text3)", fontSize: 14 }}>vai turpini ar</div>
        {[{ icon: "🇬", label: "Turpināt ar Google" }, { icon: "🍎", label: "Turpināt ar Apple" }].map((s, i) => (
          <button key={i} onClick={handleSubmit} style={{ width: "100%", padding: "14px", background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text)", fontWeight: 500, fontSize: 15, cursor: "pointer", fontFamily: "Outfit", marginBottom: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <span style={{ fontSize: 18 }}>{s.icon}</span> {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── BOTTOM NAV ───────────────────────────────────────────────────────────────
function BottomNav({ screen, onNavigate, notifCount }) {
  const tabs = [
    { id: "dashboard", icon: <Home size={20} />, label: "Sākums" },
    { id: "search", icon: <Search size={20} />, label: "Meklēt" },
    { id: "nearby", icon: <Map size={20} />, label: "Tuvāk" },
    { id: "notifications", icon: <Bell size={20} />, label: "Ziņas", badge: notifCount },
    { id: "profile", icon: <User size={20} />, label: "Profils" },
  ];
  return (
    <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: "var(--surface)", borderTop: "1.5px solid var(--border)", display: "flex", padding: "8px 0 calc(8px + env(safe-area-inset-bottom))", zIndex: 100, backdropFilter: "blur(20px)" }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onNavigate(t.id)} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, border: "none", background: "none", cursor: "pointer", position: "relative", color: screen === t.id ? "var(--accent)" : "var(--text3)", transition: "color .2s" }}>
          {t.icon}
          <span style={{ fontSize: 10, fontWeight: screen === t.id ? 700 : 500, fontFamily: "Outfit" }}>{t.label}</span>
          {t.badge > 0 && <span style={{ position: "absolute", top: 0, right: "calc(50% - 18px)", width: 16, height: 16, background: "var(--danger)", borderRadius: "50%", fontSize: 9, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>{t.badge}</span>}
        </button>
      ))}
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ user, onNavigate, dark, setDark }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Labrīt" : hour < 18 ? "Labdien" : "Labvakar";

  return (
    <div style={{ padding: "0 0 20px" }}>
      {/* Header */}
      <div style={{ padding: "24px 20px 16px", background: "linear-gradient(135deg, var(--accent2) 0%, var(--accent) 100%)", borderRadius: "0 0 28px 28px", marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginBottom: 4 }}>{greeting},</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#fff" }}>{user?.name || "Viesis"} 👋</div>
          </div>
          <button onClick={() => setDark(!dark)} style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.2)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        {/* Quick search bar */}
        <button onClick={() => onNavigate("search")} style={{ width: "100%", marginTop: 20, padding: "14px 16px", background: "rgba(255,255,255,0.15)", border: "1.5px solid rgba(255,255,255,0.25)", borderRadius: "var(--radius)", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", backdropFilter: "blur(10px)" }}>
          <Search size={18} color="rgba(255,255,255,0.8)" />
          <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 15, fontFamily: "Outfit" }}>Kur dodies?</span>
        </button>
      </div>

      <div style={{ padding: "0 20px" }}>
        {/* Quick actions */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 24 }}>
          {[
            { icon: "🔍", label: "Maršruti", screen: "search", color: "#0066FF" },
            { icon: "📍", label: "Tuvumā", screen: "nearby", color: "#00C896" },
            { icon: "🎫", label: "Biļetes", screen: "tickets", color: "#FF6B2B" },
            { icon: "🗺️", label: "Karte", screen: "gps", color: "#9B59B6" },
          ].map((a, i) => (
            <button key={i} className={`fade-up stagger-${i+1}`} onClick={() => onNavigate(a.screen)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "14px 8px", background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", cursor: "pointer", transition: "transform .15s" }}>
              <span style={{ fontSize: 22 }}>{a.icon}</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text2)", fontFamily: "Outfit" }}>{a.label}</span>
            </button>
          ))}
        </div>

        {/* Favorites */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ fontWeight: 700, fontSize: 17 }}>Iecienītie</h3>
            <button style={{ color: "var(--accent)", fontSize: 13, fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>Rediģēt</button>
          </div>
          {mockFavorites.map((f, i) => (
            <button key={f.id} className={`fade-up stagger-${i+1}`} onClick={() => onNavigate("search")} style={{ width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", marginBottom: 8, cursor: "pointer", textAlign: "left" }}>
              <span style={{ fontSize: 24 }}>{f.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{f.from} → {f.to}</div>
                <div style={{ fontSize: 13, color: "var(--text2)" }}>{f.time} ceļā</div>
              </div>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--accent-bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Navigation size={16} color="var(--accent)" />
              </div>
            </button>
          ))}
        </div>

        {/* Nearby stops */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ fontWeight: 700, fontSize: 17 }}>Tuvākās pieturas</h3>
            <button onClick={() => onNavigate("nearby")} style={{ color: "var(--accent)", fontSize: 13, fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>Visas →</button>
          </div>
          {mockStops.slice(0,2).map((s, i) => (
            <div key={s.id} className={`fade-up stagger-${i+1}`} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", marginBottom: 8 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--accent2-bg)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🚏</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                  {s.lines.map(l => <span key={l} style={{ background: "var(--surface2)", borderRadius: 6, padding: "2px 7px", fontSize: 11, fontWeight: 700, color: "var(--text2)" }}>{l}</span>)}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 13, color: "var(--text2)" }}>{s.distance}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)" }}>{s.next}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── ROUTE SEARCH ─────────────────────────────────────────────────────────────
function RouteSearch({ onNavigate }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  const handleSearch = () => {
    if (!from || !to) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setSearched(true); }, 1000);
  };

  const inputStyle = { width: "100%", padding: "14px 16px 14px 44px", background: "var(--surface2)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--text)", fontSize: 15, fontFamily: "Outfit", outline: "none" };

  if (selected !== null) {
    const r = mockRoutes[selected];
    return (
      <div style={{ padding: "20px" }}>
        <button onClick={() => setSelected(null)} style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text2)", background: "none", border: "none", cursor: "pointer", marginBottom: 20, fontFamily: "Outfit", fontSize: 15 }}>
          <ArrowLeft size={18} /> Atpakaļ
        </button>
        <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 4 }}>{r.from}</h2>
        <div style={{ color: "var(--text2)", marginBottom: 16, display: "flex", alignItems: "center", gap: 6 }}>
          <ArrowRight size={14} /> <span>{r.to}</span>
        </div>
        <div style={{ background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", padding: 20, marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <TypeBadge type={r.type} />
            <span style={{ fontWeight: 800, fontSize: 20, color: "var(--accent)" }}>€{r.price}</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {[["Atiešanas laiks", r.time], ["Ilgums", r.duration], ["Pieturas", r.stops + " pieturas"], ["Pārsēšanās", r.changes === 0 ? "Nav" : r.changes + "x"]].map(([k,v]) => (
              <div key={k}>
                <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>{k}</div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Fake route dots */}
        <div style={{ padding: "0 4px", marginBottom: 20 }}>
          {["Centrālā stacija", "Brīvības iela", "Valdemāra iela", "Gaujas iela", r.to].map((s, i, arr) => (
            <div key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 14, height: 14, borderRadius: "50%", background: i === 0 || i === arr.length-1 ? "var(--accent)" : "var(--border)", border: "2.5px solid var(--accent)", marginTop: 3, flexShrink: 0 }} />
                {i < arr.length-1 && <div style={{ width: 2, height: 28, background: "var(--border)", margin: "2px 0" }} />}
              </div>
              <div style={{ paddingBottom: 20 }}>
                <div style={{ fontWeight: i === 0 || i === arr.length-1 ? 700 : 500, fontSize: 14 }}>{s}</div>
                <div style={{ fontSize: 12, color: "var(--text3)" }}>~{(parseInt(r.duration)*((i+1)/arr.length)).toFixed(0)} min</div>
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => onNavigate("booking")} style={{ width: "100%", padding: "16px", background: "var(--accent)", border: "none", borderRadius: "var(--radius)", color: "#000", fontWeight: 700, fontSize: 16, cursor: "pointer", fontFamily: "Outfit" }}>
          Rezervēt → €{r.price}
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ fontWeight: 800, fontSize: 24, marginBottom: 4 }}>Maršrutu meklēšana</h2>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 24 }}>Atrod labāko ceļu no A uz B</p>

      {/* From/To inputs */}
      <div style={{ background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", padding: 16, marginBottom: 16 }}>
        <div style={{ position: "relative", marginBottom: 10 }}>
          <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", width: 12, height: 12, borderRadius: "50%", background: "var(--accent2)" }} />
          <input style={inputStyle} placeholder="No kuras vietas?" value={from} onChange={e => setFrom(e.target.value)} />
        </div>
        <div style={{ height: 1, background: "var(--border)", margin: "4px 0 10px 28px" }} />
        <div style={{ position: "relative" }}>
          <MapPin size={14} color="var(--accent)" style={{ position: "absolute", left: 15, top: "50%", transform: "translateY(-50%)" }} />
          <input style={inputStyle} placeholder="Uz kuru vietu?" value={to} onChange={e => setTo(e.target.value)} />
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, overflowX: "auto", paddingBottom: 4 }}>
        {["Visi", "🚌 Autobuss", "🚂 Vilciens", "🚋 Tramvajs"].map((f, i) => (
          <button key={f} style={{ padding: "8px 14px", borderRadius: 20, border: "1.5px solid var(--border)", background: i === 0 ? "var(--accent)" : "var(--surface)", color: i === 0 ? "#000" : "var(--text2)", fontWeight: 600, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap", fontFamily: "Outfit" }}>{f}</button>
        ))}
      </div>

      <button onClick={handleSearch} style={{ width: "100%", padding: "16px", background: "var(--accent2)", border: "none", borderRadius: "var(--radius)", color: "#fff", fontWeight: 700, fontSize: 16, cursor: "pointer", fontFamily: "Outfit", marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        {loading ? <div style={{ width: 20, height: 20, border: "2.5px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> : <><Search size={18} /> Meklēt maršrutus</>}
      </button>

      {searched && (
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>Atrasti {mockRoutes.length} maršruti</div>
          {mockRoutes.map((r, i) => (
            <button key={r.id} onClick={() => setSelected(i)} style={{ width: "100%", textAlign: "left", padding: "16px", background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", marginBottom: 10, cursor: "pointer" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <TypeBadge type={r.type} />
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 800, fontSize: 18, color: "var(--accent)" }}>€{r.price}</div>
                  {r.delay > 0 && <div style={{ fontSize: 11, color: "var(--danger)" }}>+{r.delay} min kavēšanās</div>}
                </div>
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>{r.line}</div>
              <div style={{ display: "flex", gap: 16, color: "var(--text2)", fontSize: 13 }}>
                <span>🕐 {r.time}</span>
                <span>⏱ {r.duration}</span>
                <span>🔄 {r.changes === 0 ? "Tieši" : r.changes + " pārsēšanās"}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {!searched && (
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>Nesenās meklēšanas</div>
          {[["Rīga → Jūrmala", "Vakar"], ["Centrs → Āgenskalns", "3 dienas atpakaļ"]].map(([r, t], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", marginBottom: 8, cursor: "pointer" }}>
              <Clock size={16} color="var(--text3)" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{r}</div>
                <div style={{ fontSize: 12, color: "var(--text3)" }}>{t}</div>
              </div>
              <ArrowRight size={14} color="var(--text3)" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── BOOKING ──────────────────────────────────────────────────────────────────
function BookingPage({ onNavigate }) {
  const [step, setStep] = useState(0);
  const steps = ["Maršruts", "Datums", "Dati", "Apstiprinājums"];
  const [date, setDate] = useState("2026-04-01");
  const [passengers, setPassengers] = useState(1);
  const [name, setName] = useState("Maksims Konotops");

  if (step === 4) {
    return (
      <div style={{ padding: "40px 24px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--accent-bg)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, marginBottom: 24 }}>✅</div>
        <h2 style={{ fontWeight: 800, fontSize: 26, marginBottom: 10 }}>Rezervācija veiksmīga!</h2>
        <p style={{ color: "var(--text2)", marginBottom: 32 }}>Jūsu biļete ir nosūtīta uz e-pastu un saglabāta profilā.</p>
        <div style={{ background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", padding: 20, width: "100%", marginBottom: 24 }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>🎫</div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>Centrālā stacija → Jūrmala</div>
          <div style={{ color: "var(--text2)", fontSize: 14, marginTop: 8 }}>01.04.2026 · 08:45 · {passengers} pasažier{passengers > 1 ? "i" : "is"}</div>
          <div style={{ fontFamily: "DM Mono, monospace", fontSize: 13, color: "var(--text3)", marginTop: 12, letterSpacing: 2 }}>BIĻETE: TG-{Math.random().toString(36).slice(2,8).toUpperCase()}</div>
        </div>
        <button onClick={() => onNavigate("gps")} style={{ width: "100%", padding: "16px", background: "var(--accent)", border: "none", borderRadius: "var(--radius)", color: "#000", fontWeight: 700, fontSize: 16, cursor: "pointer", fontFamily: "Outfit", marginBottom: 10 }}>
          Izsekot reāllaikā →
        </button>
        <button onClick={() => onNavigate("dashboard")} style={{ width: "100%", padding: "14px", background: "transparent", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text2)", fontWeight: 500, fontSize: 15, cursor: "pointer", fontFamily: "Outfit" }}>
          Uz sākumu
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
        <button onClick={() => step > 0 ? setStep(s => s-1) : onNavigate("search")} style={{ width: 36, height: 36, borderRadius: 10, border: "1.5px solid var(--border)", background: "var(--surface)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><ChevronLeft size={18} color="var(--text2)" /></button>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{steps[step]}</div>
          <div style={{ fontSize: 12, color: "var(--text3)" }}>Solis {step+1} no {steps.length}</div>
        </div>
      </div>

      {/* Progress */}
      <div style={{ display: "flex", gap: 6, marginBottom: 28 }}>
        {steps.map((_, i) => <div key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i <= step ? "var(--accent)" : "var(--border)", transition: "background .3s" }} />)}
      </div>

      {step === 0 && (
        <div>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 18 }}>Izvēlies maršrutu</h3>
          {mockRoutes.map((r, i) => (
            <button key={r.id} onClick={() => setStep(1)} style={{ width: "100%", textAlign: "left", padding: "16px", background: i === 0 ? "var(--accent-bg)" : "var(--surface)", border: `1.5px solid ${i === 0 ? "var(--accent)" : "var(--border)"}`, borderRadius: "var(--radius)", marginBottom: 10, cursor: "pointer" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <TypeBadge type={r.type} />
                <span style={{ fontWeight: 800, color: "var(--accent)" }}>€{r.price}</span>
              </div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{r.line}</div>
              <div style={{ fontSize: 13, color: "var(--text2)" }}>🕐 {r.time} · ⏱ {r.duration}</div>
            </button>
          ))}
        </div>
      )}

      {step === 1 && (
        <div>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 18 }}>Datums un laiks</h3>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, color: "var(--text2)", marginBottom: 8, display: "block" }}>Ceļošanas datums</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: "100%", padding: "14px 16px", background: "var(--surface2)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--text)", fontSize: 15, fontFamily: "Outfit", outline: "none" }} />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, color: "var(--text2)", marginBottom: 8, display: "block" }}>Pasažieru skaits</label>
            <div style={{ display: "flex", alignItems: "center", gap: 16, background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "12px 16px", width: "fit-content" }}>
              <button onClick={() => setPassengers(p => Math.max(1,p-1))} style={{ width: 32, height: 32, borderRadius: 8, border: "1.5px solid var(--border)", background: "var(--surface2)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Minus size={14} color="var(--text2)" /></button>
              <span style={{ fontWeight: 700, fontSize: 18, minWidth: 24, textAlign: "center" }}>{passengers}</span>
              <button onClick={() => setPassengers(p => Math.min(6,p+1))} style={{ width: 32, height: 32, borderRadius: 8, border: "1.5px solid var(--border)", background: "var(--surface2)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Plus size={14} color="var(--text2)" /></button>
            </div>
          </div>
          <button onClick={() => setStep(2)} style={{ width: "100%", padding: "16px", background: "var(--accent)", border: "none", borderRadius: "var(--radius)", color: "#000", fontWeight: 700, fontSize: 16, cursor: "pointer", fontFamily: "Outfit" }}>Turpināt →</button>
        </div>
      )}

      {step === 2 && (
        <div>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 18 }}>Pasažiera dati</h3>
          {[["Vārds, Uzvārds", name, setName, "text"], ["E-pasts", "user@example.com", null, "email"], ["Tālrunis", "+371 2X XXX XXX", null, "tel"]].map(([p, v, fn, t]) => (
            <div key={p} style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, color: "var(--text2)", marginBottom: 6, display: "block" }}>{p}</label>
              <input type={t} defaultValue={v} onChange={fn ? e => fn(e.target.value) : undefined} style={{ width: "100%", padding: "14px 16px", background: "var(--surface2)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", color: "var(--text)", fontSize: 15, fontFamily: "Outfit", outline: "none" }} />
            </div>
          ))}
          <button onClick={() => setStep(3)} style={{ width: "100%", padding: "16px", background: "var(--accent)", border: "none", borderRadius: "var(--radius)", color: "#000", fontWeight: 700, fontSize: 16, cursor: "pointer", fontFamily: "Outfit", marginTop: 10 }}>Turpināt →</button>
        </div>
      )}

      {step === 3 && (
        <div>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 18 }}>Apstiprinājums</h3>
          <div style={{ background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", padding: 20, marginBottom: 16 }}>
            {[["Maršruts", "Centrālā stacija → Jūrmala"], ["Datums", date], ["Laiks", "08:45"], ["Pasažieri", passengers + "x pieaugušais"], ["Kopā", `€${(2.50 * passengers).toFixed(2)}`]].map(([k,v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ color: "var(--text2)", fontSize: 14 }}>{k}</span>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", padding: 20, marginBottom: 20 }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}><CreditCard size={16} color="var(--text2)" /> Maksājuma metode</div>
            {[["💳 Vīza **** 4892", true], ["🏦 Bankas pārskaitījums", false]].map(([m, sel]) => (
              <div key={m} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0" }}>
                <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2.5px solid ${sel ? "var(--accent)" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {sel && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent)" }} />}
                </div>
                <span style={{ fontSize: 14 }}>{m}</span>
              </div>
            ))}
          </div>
          <button onClick={() => setStep(4)} style={{ width: "100%", padding: "16px", background: "var(--accent)", border: "none", borderRadius: "var(--radius)", color: "#000", fontWeight: 700, fontSize: 16, cursor: "pointer", fontFamily: "Outfit" }}>
            Apstiprināt un maksāt →
          </button>
        </div>
      )}
    </div>
  );
}

// ─── GPS PAGE ─────────────────────────────────────────────────────────────────
function GPSPage({ onNavigate }) {
  const [progress, setProgress] = useState(35);

  useEffect(() => {
    const t = setInterval(() => setProgress(p => p >= 100 ? 100 : p + 0.3), 300);
    return () => clearInterval(t);
  }, []);

  const stops = ["Centrālā stacija", "Brīvības iela", "Elizabetes iela", "Valdemāra iela", "Jūrmala"];
  const currentStop = Math.floor((progress / 100) * (stops.length - 1));

  return (
    <div>
      {/* Fake map */}
      <div style={{ height: 260, background: "linear-gradient(135deg, #1a2744 0%, #0d1d35 100%)", position: "relative", overflow: "hidden" }}>
        {/* Grid lines */}
        {[...Array(8)].map((_,i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: `${i*30+10}px`, height: 1, background: "rgba(255,255,255,0.04)" }} />)}
        {[...Array(6)].map((_,i) => <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: `${i*70+10}px`, width: 1, background: "rgba(255,255,255,0.04)" }} />)}

        {/* Route line */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <path d="M 30 200 Q 80 150 140 120 Q 200 90 280 80 Q 360 70 400 50" stroke="#00D9A3" strokeWidth="3" fill="none" strokeDasharray="6 3" opacity="0.7" />
          <circle cx={30 + (progress/100)*370} cy={200 - (progress/100)*150 + Math.sin(progress/10)*8} r="8" fill="#00D9A3" />
          <circle cx={30 + (progress/100)*370} cy={200 - (progress/100)*150 + Math.sin(progress/10)*8} r="16" fill="rgba(0,217,163,0.2)" />
        </svg>

        {/* Stop dots */}
        {stops.map((_, i) => {
          const x = 30 + (i/(stops.length-1))*370;
          const y = 200 - (i/(stops.length-1))*150;
          return <div key={i} style={{ position: "absolute", left: x-5, top: y-5, width: 10, height: 10, borderRadius: "50%", background: i <= currentStop ? "var(--accent)" : "rgba(255,255,255,0.2)", border: "2px solid rgba(255,255,255,0.3)" }} />;
        })}

        {/* Map overlay buttons */}
        <div style={{ position: "absolute", right: 12, top: 12, display: "flex", flexDirection: "column", gap: 6 }}>
          {["+", "−"].map(s => <button key={s} style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>{s}</button>)}
        </div>

        <div style={{ position: "absolute", bottom: 12, left: 12, background: "rgba(0,217,163,0.15)", backdropFilter: "blur(10px)", border: "1px solid rgba(0,217,163,0.3)", borderRadius: 10, padding: "6px 12px", display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#00D9A3", animation: "pulse 1.5s ease infinite" }} />
          <span style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>Reāllaika izsekošana</span>
        </div>
      </div>

      <div style={{ padding: "20px" }}>
        {/* Status card */}
        <div style={{ background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", padding: 20, marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 4 }}>NĀKAMĀ PIETURA</div>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{stops[Math.min(currentStop+1, stops.length-1)]}</div>
              <div style={{ color: "var(--accent)", fontWeight: 600, fontSize: 14 }}>~{Math.max(1, Math.round((1-progress/100)*38))} minūtes</div>
            </div>
            <TypeBadge type="train" />
          </div>

          {/* Progress bar */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text3)", marginBottom: 8 }}>
              <span>{stops[0]}</span><span>{stops[stops.length-1]}</span>
            </div>
            <div style={{ height: 6, background: "var(--border)", borderRadius: 99, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg, var(--accent2), var(--accent))", borderRadius: 99, transition: "width .5s ease" }} />
            </div>
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1, textAlign: "center", padding: "10px", background: "var(--surface2)", borderRadius: "var(--radius-sm)" }}>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{Math.round(progress)}%</div>
              <div style={{ fontSize: 11, color: "var(--text3)" }}>Pabeigts</div>
            </div>
            <div style={{ flex: 1, textAlign: "center", padding: "10px", background: "var(--surface2)", borderRadius: "var(--radius-sm)" }}>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{Math.max(0, Math.round((1-progress/100)*38))}</div>
              <div style={{ fontSize: 11, color: "var(--text3)" }}>Minūtes</div>
            </div>
            <div style={{ flex: 1, textAlign: "center", padding: "10px", background: "var(--surface2)", borderRadius: "var(--radius-sm)" }}>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{stops.length - Math.min(currentStop+1, stops.length-1)}</div>
              <div style={{ fontSize: 11, color: "var(--text3)" }}>Pieturas</div>
            </div>
          </div>
        </div>

        {/* Stops list */}
        <h3 style={{ fontWeight: 700, marginBottom: 12 }}>Pieturu saraksts</h3>
        {stops.map((s, i) => (
          <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 8 }}>
            <div style={{ width: 14, height: 14, borderRadius: "50%", background: i < currentStop ? "var(--accent)" : i === currentStop ? "var(--accent2)" : "var(--border)", border: "2.5px solid " + (i <= currentStop ? "var(--accent)" : "var(--border)"), flexShrink: 0 }} />
            <span style={{ fontSize: 14, fontWeight: i === currentStop ? 700 : 400, color: i <= currentStop ? "var(--text)" : "var(--text3)" }}>{s}</span>
            {i === currentStop && <span style={{ background: "var(--accent2-bg)", color: "var(--accent2)", fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6 }}>ŠEIT</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── NEARBY ───────────────────────────────────────────────────────────────────
function NearbyPage({ onNavigate }) {
  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ fontWeight: 800, fontSize: 24, marginBottom: 4 }}>Tuvākās pieturas</h2>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 20 }}>📍 Rīga, Brīvības iela</p>

      {/* Fake radar */}
      <div style={{ background: "linear-gradient(135deg, #0F1A2E, #172033)", borderRadius: "var(--radius)", height: 160, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20, position: "relative", overflow: "hidden" }}>
        {[80,55,30].map((r,i) => <div key={i} style={{ position: "absolute", width: r*2, height: r*2, borderRadius: "50%", border: "1px solid rgba(0,217,163,0.2)" }} />)}
        <div style={{ width: 12, height: 12, borderRadius: "50%", background: "var(--accent)", zIndex: 1 }} />
        {mockStops.map((s, i) => {
          const angles = [45, 120, 220];
          const dists = [0.3, 0.55, 0.75];
          const x = Math.cos(angles[i]*Math.PI/180)*80*dists[i];
          const y = Math.sin(angles[i]*Math.PI/180)*60*dists[i];
          return <div key={i} style={{ position: "absolute", left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)`, width: 10, height: 10, borderRadius: "50%", background: "var(--accent2)", transform: "translate(-50%,-50%)" }} />;
        })}
      </div>

      {mockStops.map((s, i) => (
        <div key={s.id} className={`fade-up stagger-${i+1}`} style={{ padding: "16px", background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>🚏 {s.name}</div>
              <div style={{ color: "var(--text3)", fontSize: 13 }}>{s.distance}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 700, color: "var(--accent)", fontSize: 16 }}>{s.next}</div>
              <div style={{ fontSize: 12, color: "var(--text3)" }}>nākamais</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {s.lines.map(l => <span key={l} style={{ padding: "4px 10px", background: "var(--accent2-bg)", color: "var(--accent2)", borderRadius: 8, fontSize: 12, fontWeight: 700 }}>{l}</span>)}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
function NotificationsPage({ onNavigate }) {
  const [notifs, setNotifs] = useState(mockNotifications);
  const icons = { delay: "⚠️", info: "ℹ️", alert: "🚨" };
  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontWeight: 800, fontSize: 24 }}>Paziņojumi</h2>
        <button onClick={() => setNotifs(n => n.map(x => ({ ...x, read: true })))} style={{ color: "var(--accent)", fontSize: 13, fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>Visi lasīti</button>
      </div>
      {notifs.map((n, i) => (
        <div key={n.id} className={`fade-up stagger-${i+1}`} onClick={() => setNotifs(ns => ns.map(x => x.id === n.id ? {...x, read: true} : x))} style={{ padding: "16px", background: "var(--surface)", border: `1.5px solid ${!n.read ? "var(--accent2)" : "var(--border)"}`, borderRadius: "var(--radius)", marginBottom: 10, cursor: "pointer", display: "flex", gap: 14, alignItems: "flex-start", opacity: n.read ? 0.7 : 1 }}>
          <span style={{ fontSize: 22 }}>{icons[n.type]}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: n.read ? 500 : 700, fontSize: 14 }}>{n.text}</div>
            <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 4 }}>{n.time}</div>
          </div>
          {!n.read && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent2)", marginTop: 4, flexShrink: 0 }} />}
        </div>
      ))}
    </div>
  );
}

// ─── TICKETS ──────────────────────────────────────────────────────────────────
function TicketsPage({ onNavigate }) {
  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ fontWeight: 800, fontSize: 24, marginBottom: 20 }}>Manas biļetes</h2>

      {/* Active ticket */}
      <div style={{ background: "linear-gradient(135deg, var(--accent2) 0%, var(--accent) 100%)", borderRadius: "var(--radius)", padding: 20, marginBottom: 20, color: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
          <span style={{ fontSize: 13, opacity: 0.8 }}>AKTĪVĀ BIĻETE</span>
          <span style={{ background: "rgba(255,255,255,0.2)", borderRadius: 8, padding: "4px 10px", fontSize: 12, fontWeight: 600 }}>AKTĪVA</span>
        </div>
        <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 4 }}>Centrālā → Jūrmala</div>
        <div style={{ opacity: 0.8, fontSize: 14, marginBottom: 16 }}>01.04.2026 · 08:45</div>
        <div style={{ fontFamily: "DM Mono, monospace", fontSize: 14, letterSpacing: 3, opacity: 0.9, background: "rgba(0,0,0,0.15)", borderRadius: 8, padding: "10px 14px", textAlign: "center" }}>
          TG-K7M2X9
        </div>
      </div>

      <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 17 }}>Braucienu vēsture</h3>
      {mockHistory.map((h, i) => (
        <div key={i} className={`fade-up stagger-${i+1}`} style={{ padding: "14px 16px", background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", marginBottom: 8, display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 22 }}>{ h.type === "bus" ? "🚌" : h.type === "train" ? "🚂" : "🚋" }</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{h.from} → {h.to}</div>
            <div style={{ fontSize: 12, color: "var(--text3)" }}>{h.date}</div>
          </div>
          <span style={{ fontWeight: 700, color: "var(--text2)" }}>€{h.price}</span>
        </div>
      ))}
    </div>
  );
}

// ─── PROFILE ──────────────────────────────────────────────────────────────────
function ProfilePage({ user, onNavigate, onLogout }) {
  return (
    <div style={{ padding: "20px" }}>
      {/* Avatar */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 28, paddingTop: 12 }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, var(--accent2), var(--accent))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, marginBottom: 12, border: "3px solid var(--border)" }}>
          👤
        </div>
        <div style={{ fontWeight: 800, fontSize: 20 }}>{user?.name || "Viesis"}</div>
        <div style={{ color: "var(--text2)", fontSize: 14 }}>{user?.email || "guest@example.com"}</div>
        <div style={{ marginTop: 10, background: "var(--accent-bg)", color: "var(--accent)", padding: "4px 14px", borderRadius: 20, fontSize: 13, fontWeight: 600 }}>Standarta konts</div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 24 }}>
        {[["12", "Braucieni"], ["€24.50", "Iztērēts"], ["3", "Biļetes"]].map(([v,l]) => (
          <div key={l} style={{ textAlign: "center", padding: "14px 8px", background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
            <div style={{ fontWeight: 800, fontSize: 16 }}>{v}</div>
            <div style={{ fontSize: 11, color: "var(--text3)" }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Settings list */}
      <div style={{ background: "var(--surface)", border: "1.5px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden", marginBottom: 16 }}>
        {[
          { icon: "👤", label: "Rediģēt profilu" },
          { icon: "🔔", label: "Paziņojumu iestatījumi" },
          { icon: "💳", label: "Maksājuma metodes" },
          { icon: "🌍", label: "Valoda: Latviešu" },
          { icon: "🎨", label: "Izskats" },
          { icon: "🔒", label: "Privātums un drošība" },
        ].map((item, i, arr) => (
          <button key={item.label} style={{ width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "16px", background: "none", border: "none", borderBottom: i < arr.length-1 ? "1px solid var(--border)" : "none", cursor: "pointer", textAlign: "left" }}>
            <span style={{ fontSize: 20 }}>{item.icon}</span>
            <span style={{ flex: 1, fontSize: 15, fontWeight: 500, color: "var(--text)", fontFamily: "Outfit" }}>{item.label}</span>
            <ChevronRight size={16} color="var(--text3)" />
          </button>
        ))}
      </div>

      <button onClick={onLogout} style={{ width: "100%", padding: "14px", background: "rgba(255,71,87,0.1)", border: "1.5px solid rgba(255,71,87,0.3)", borderRadius: "var(--radius)", color: "var(--danger)", fontWeight: 600, fontSize: 15, cursor: "pointer", fontFamily: "Outfit", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <LogOut size={16} /> Iziet no konta
      </button>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("landing");
  const [user, setUser] = useState(null);
  const [dark, setDark] = useState(false);
  const unread = mockNotifications.filter(n => !n.read).length;

  const mainScreens = ["dashboard", "search", "nearby", "notifications", "profile", "gps", "tickets", "booking"];

  const handleLogin = (u) => { setUser(u); setScreen("dashboard"); };
  const handleLogout = () => { setUser(null); setScreen("landing"); };

  return (
    <div className={dark ? "dark" : ""} style={{ fontFamily: "Outfit, sans-serif" }}>
      <style>{styles}</style>
      <div className="app">
        <div className="screen">
          {screen === "landing" && <LandingPage onGetStarted={setScreen} dark={dark} setDark={setDark} />}
          {screen === "auth" && <AuthPage onLogin={handleLogin} onBack={() => setScreen("landing")} dark={dark} setDark={setDark} />}
          {screen === "dashboard" && <Dashboard user={user} onNavigate={setScreen} dark={dark} setDark={setDark} />}
          {screen === "search" && <RouteSearch onNavigate={setScreen} />}
          {screen === "booking" && <BookingPage onNavigate={setScreen} />}
          {screen === "gps" && <GPSPage onNavigate={setScreen} />}
          {screen === "nearby" && <NearbyPage onNavigate={setScreen} />}
          {screen === "notifications" && <NotificationsPage onNavigate={setScreen} />}
          {screen === "tickets" && <TicketsPage onNavigate={setScreen} />}
          {screen === "profile" && <ProfilePage user={user} onNavigate={setScreen} onLogout={handleLogout} />}
        </div>

        {mainScreens.includes(screen) && (
          <BottomNav screen={screen} onNavigate={setScreen} notifCount={unread} />
        )}
      </div>
    </div>
  );
}
