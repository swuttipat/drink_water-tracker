import { useState, useEffect, useCallback } from "react";

const GOAL_ML = 2000;
const QUICK_AMOUNTS = [100, 200, 250, 500];

const getTodayKey = () => new Date().toISOString().slice(0, 10);

const formatDate = (key) => {
  const d = new Date(key + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};

const getLast14Days = () => {
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
};

// ── Circular Progress Ring ──────────────────────────────────────────
function CircleRing({ pct, size = 200 }) {
  const r = 80;
  const circ = 2 * Math.PI * r;
  const dash = circ * Math.min(pct, 1);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx="100" cy="100" r={r} fill="none" stroke="rgba(186,230,253,0.15)" strokeWidth="14" />
      <circle
        cx="100" cy="100" r={r}
        fill="none"
        stroke="url(#ringGrad)"
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        strokeDashoffset={circ * 0.25}
        style={{ transition: "stroke-dasharray 0.6s cubic-bezier(.4,0,.2,1)" }}
      />
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#6ee7f7" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// ── Bar Chart ───────────────────────────────────────────────────────
function HistoryChart({ data }) {
  const max = Math.max(...data.map((d) => d.ml), GOAL_ML);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120, padding: "0 4px" }}>
      {data.map((d) => {
        const isToday = d.key === getTodayKey();
        const barH = Math.round((d.ml / max) * 100);
        const goalH = Math.round((GOAL_ML / max) * 100);
        return (
          <div key={d.key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div style={{ position: "relative", width: "100%", height: 100, display: "flex", alignItems: "flex-end" }}>
              <div style={{
                position: "absolute", bottom: `${goalH}%`, left: 0, right: 0,
                borderTop: "1.5px dashed rgba(56,189,248,0.35)", pointerEvents: "none",
              }} />
              <div style={{
                width: "100%", height: `${Math.max(barH, 2)}%`, borderRadius: 6,
                background: isToday
                  ? "linear-gradient(180deg,#38bdf8,#0ea5e9)"
                  : d.ml >= GOAL_ML
                  ? "linear-gradient(180deg,#34d399,#059669)"
                  : "rgba(56,189,248,0.28)",
                transition: "height 0.5s cubic-bezier(.4,0,.2,1)",
                boxShadow: isToday ? "0 0 12px rgba(56,189,248,0.45)" : "none",
              }} />
            </div>
            <span style={{
              fontSize: 9, color: isToday ? "#38bdf8" : "rgba(186,230,253,0.5)",
              fontFamily: "'DM Sans', sans-serif", fontWeight: isToday ? 700 : 400,
              whiteSpace: "nowrap", overflow: "hidden", width: "100%", textAlign: "center",
            }}>
              {new Date(d.key + "T00:00:00").toLocaleDateString("en-US", { weekday: "narrow" })}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ── Main App ────────────────────────────────────────────────────────
export default function WaterTracker() {
  const [history, setHistory] = useState({});
  const [customMl, setCustomMl] = useState("");
  const [view, setView] = useState("home");
  const [loaded, setLoaded] = useState(false);
  const [splash, setSplash] = useState(false);

  // ── Load from localStorage ────────────────
  useEffect(() => {
    try {
      const saved = localStorage.getItem("water-history");
      if (saved) setHistory(JSON.parse(saved));
    } catch (_) {}
    setLoaded(true);
  }, []);

  // ── Save to localStorage ──────────────────
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("water-history", JSON.stringify(history));
    } catch (_) {}
  }, [history, loaded]);

  const todayKey = getTodayKey();
  const todayMl = history[todayKey] || 0;
  const pct = todayMl / GOAL_ML;

  const addWater = useCallback((ml) => {
    setHistory((prev) => ({ ...prev, [todayKey]: (prev[todayKey] || 0) + ml }));
    setSplash(true);
    setTimeout(() => setSplash(false), 600);
  }, [todayKey]);

  const removeWater = useCallback((ml) => {
    setHistory((prev) => ({
      ...prev,
      [todayKey]: Math.max(0, (prev[todayKey] || 0) - ml),
    }));
  }, [todayKey]);

  const reset = () => setHistory((prev) => ({ ...prev, [todayKey]: 0 }));

  const chartData = getLast14Days().map((key) => ({ key, ml: history[key] || 0 }));

  const avgLast7 = (() => {
    const last7 = getLast14Days().slice(-7).map((k) => history[k] || 0);
    return Math.round(last7.reduce((a, b) => a + b, 0) / 7);
  })();

  const streakDays = (() => {
    const days = getLast14Days().slice().reverse();
    let s = 0;
    for (const k of days) {
      if ((history[k] || 0) >= GOAL_ML) s++;
      else break;
    }
    return s;
  })();

  if (!loaded) return (
    <div style={{ minHeight: "100dvh", background: "#050e1a", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ color: "#38bdf8", fontFamily: "DM Sans, sans-serif", fontSize: 18 }}>Loading…</span>
    </div>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { height: 100%; background: #050e1a; }
        body { height: 100%; background: #050e1a; -webkit-tap-highlight-color: transparent; }
        #root { height: 100%; }

        @keyframes splashRipple {
          0%  { transform: scale(0.8); opacity: 0.7; }
          100%{ transform: scale(1.6); opacity: 0; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes waveMove {
          0%  { transform: translateX(0); }
          100%{ transform: translateX(18px); }
        }

        .quick-btn {
          background: rgba(56,189,248,0.08);
          border: 1.5px solid rgba(56,189,248,0.2);
          color: #7dd3fc;
          border-radius: 14px;
          padding: 10px 0;
          font-family: 'DM Sans', sans-serif;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s, transform 0.1s, border-color 0.15s;
          flex: 1;
          -webkit-user-select: none;
          user-select: none;
        }
        .quick-btn:active {
          background: rgba(56,189,248,0.22);
          transform: scale(0.94);
          border-color: rgba(56,189,248,0.5);
        }
        .nav-btn {
          flex: 1; background: none; border: none;
          font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600;
          cursor: pointer; padding: 10px 0;
          transition: color 0.2s;
          -webkit-user-select: none;
          user-select: none;
        }
        .danger-btn {
          flex: 1;
          background: rgba(248,113,113,0.07);
          border: 1.5px solid rgba(248,113,113,0.18);
          color: rgba(252,165,165,0.7);
          border-radius: 14px;
          padding: 10px 0;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          font-weight: 600;
          cursor: pointer;
          -webkit-user-select: none;
          user-select: none;
        }
        .danger-btn:active { opacity: 0.7; transform: scale(0.96); }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }

        /* Scrollable main content */
        .scroll-area {
          flex: 1;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
        }
      `}</style>

      <div style={{
        height: "100dvh",
        background: "radial-gradient(ellipse at 30% 0%, #071a2f 0%, #050e1a 70%)",
        fontFamily: "'DM Sans', sans-serif",
        display: "flex", flexDirection: "column",
        maxWidth: 430, margin: "0 auto",
        position: "relative",
      }}>
        {/* Ambient glow */}
        <div style={{
          position: "fixed", top: -60, left: "50%", transform: "translateX(-50%)",
          width: 280, height: 280, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(56,189,248,0.1) 0%, transparent 70%)",
          pointerEvents: "none", zIndex: 0,
        }} />

        {/* ── TOP NAV ─────────────────────────────── */}
        <div style={{
          display: "flex", gap: 2, padding: "14px 20px 0",
          borderBottom: "1px solid rgba(56,189,248,0.08)", zIndex: 1, flexShrink: 0,
        }}>
          <button className="nav-btn" onClick={() => setView("home")}
            style={{ color: view === "home" ? "#38bdf8" : "rgba(186,230,253,0.35)" }}>
            💧 Today
          </button>
          <button className="nav-btn" onClick={() => setView("history")}
            style={{ color: view === "history" ? "#38bdf8" : "rgba(186,230,253,0.35)" }}>
            📊 History
          </button>
        </div>

        {/* ── HOME VIEW ───────────────────────────── */}
        {view === "home" && (
          <div className="scroll-area" style={{ zIndex: 1 }}>
            <div style={{ padding: "24px 20px 40px", display: "flex", flexDirection: "column", gap: 24, animation: "fadeUp 0.3s ease" }}>

              {/* Date + title */}
              <div>
                <p style={{ color: "rgba(186,230,253,0.4)", fontSize: 13, fontWeight: 500 }}>
                  {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                </p>
                <h1 style={{ color: "#e0f2fe", fontSize: 26, fontWeight: 700, lineHeight: 1.2, marginTop: 2 }}>
                  Daily Water Intake
                </h1>
              </div>

              {/* Progress ring */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ position: "relative", width: 200, height: 200 }}>
                  <CircleRing pct={pct} />
                  <div style={{
                    position: "absolute", inset: 0, display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                  }}>
                    <span style={{ fontSize: 36, fontWeight: 700, color: "#e0f2fe", letterSpacing: -1 }}>
                      {(todayMl / 1000).toFixed(1)}
                    </span>
                    <span style={{ fontSize: 13, color: "rgba(186,230,253,0.5)", fontWeight: 500 }}>
                      / {(GOAL_ML / 1000).toFixed(1)} L
                    </span>
                  </div>
                  {splash && (
                    <div style={{
                      position: "absolute", inset: 0, borderRadius: "50%",
                      border: "3px solid rgba(56,189,248,0.55)",
                      animation: "splashRipple 0.6s ease-out forwards",
                      pointerEvents: "none",
                    }} />
                  )}
                </div>
                <p style={{ color: pct >= 1 ? "#34d399" : "rgba(186,230,253,0.5)", fontSize: 14, fontWeight: 500, textAlign: "center" }}>
                  {pct >= 1 ? "🎉 Goal reached! Great job!" : `${Math.round(GOAL_ML - todayMl)} ml to go`}
                </p>
              </div>

              {/* Quick add */}
              <div>
                <p style={{ color: "rgba(186,230,253,0.38)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 10 }}>
                  Quick Add
                </p>
                <div style={{ display: "flex", gap: 8 }}>
                  {QUICK_AMOUNTS.map((ml) => (
                    <button key={ml} className="quick-btn" onClick={() => addWater(ml)}>
                      +{ml >= 1000 ? `${ml / 1000}L` : ml}
                      <span style={{ display: "block", fontSize: 10, opacity: 0.55, fontWeight: 400 }}>ml</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom amount */}
              <div>
                <p style={{ color: "rgba(186,230,253,0.38)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, marginBottom: 10 }}>
                  Custom Amount
                </p>
                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="e.g. 350"
                    value={customMl}
                    onChange={(e) => setCustomMl(e.target.value)}
                    style={{
                      flex: 1, background: "rgba(56,189,248,0.07)",
                      border: "1.5px solid rgba(56,189,248,0.18)", borderRadius: 14,
                      padding: "11px 14px", color: "#e0f2fe", fontSize: 16, outline: "none",
                      fontFamily: "'DM Mono', monospace",
                    }}
                  />
                  <button
                    className="quick-btn"
                    style={{ flex: "0 0 auto", padding: "11px 20px", fontSize: 14 }}
                    onClick={() => {
                      const v = parseInt(customMl, 10);
                      if (v > 0) { addWater(v); setCustomMl(""); }
                    }}
                  >Add</button>
                </div>
              </div>

              {/* Undo / Reset */}
              <div style={{ display: "flex", gap: 10 }}>
                <button className="danger-btn" onClick={() => removeWater(100)}>↩ Undo 100ml</button>
                <button className="danger-btn" onClick={reset}>🗑 Reset Today</button>
              </div>

            </div>
          </div>
        )}

        {/* ── HISTORY VIEW ────────────────────────── */}
        {view === "history" && (
          <div className="scroll-area" style={{ zIndex: 1 }}>
            <div style={{ padding: "24px 20px 40px", display: "flex", flexDirection: "column", gap: 22, animation: "fadeUp 0.3s ease" }}>

              <div>
                <h2 style={{ color: "#e0f2fe", fontSize: 22, fontWeight: 700 }}>Water History</h2>
                <p style={{ color: "rgba(186,230,253,0.38)", fontSize: 13 }}>Last 14 days</p>
              </div>

              {/* Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[
                  { label: "Today", value: `${(todayMl / 1000).toFixed(1)}L` },
                  { label: "7-day avg", value: `${(avgLast7 / 1000).toFixed(1)}L` },
                  { label: "🔥 Streak", value: `${streakDays}d` },
                ].map((s) => (
                  <div key={s.label} style={{
                    background: "rgba(56,189,248,0.06)",
                    border: "1px solid rgba(56,189,248,0.13)",
                    borderRadius: 14, padding: "14px 10px", textAlign: "center",
                  }}>
                    <p style={{ color: "#38bdf8", fontSize: 20, fontWeight: 700 }}>{s.value}</p>
                    <p style={{ color: "rgba(186,230,253,0.42)", fontSize: 11, marginTop: 2 }}>{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div style={{
                background: "rgba(56,189,248,0.04)",
                border: "1px solid rgba(56,189,248,0.11)",
                borderRadius: 18, padding: "18px 14px",
              }}>
                <p style={{ color: "rgba(186,230,253,0.38)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>
                  Daily Intake — dashed line = goal (2L)
                </p>
                <HistoryChart data={chartData} />
              </div>

              {/* Day list */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[...chartData].reverse().map((d) => {
                  const isToday = d.key === todayKey;
                  const reached = d.ml >= GOAL_ML;
                  return (
                    <div key={d.key} style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      background: isToday ? "rgba(56,189,248,0.09)" : "rgba(56,189,248,0.03)",
                      border: `1px solid ${isToday ? "rgba(56,189,248,0.25)" : "rgba(56,189,248,0.07)"}`,
                      borderRadius: 12, padding: "12px 14px",
                    }}>
                      <div>
                        <p style={{ color: isToday ? "#e0f2fe" : "rgba(186,230,253,0.65)", fontSize: 14, fontWeight: isToday ? 600 : 400 }}>
                          {isToday ? "Today" : formatDate(d.key)}
                        </p>
                        <div style={{ width: 120, height: 4, background: "rgba(56,189,248,0.12)", borderRadius: 4, marginTop: 5, overflow: "hidden" }}>
                          <div style={{
                            height: "100%", borderRadius: 4,
                            width: `${Math.min((d.ml / GOAL_ML) * 100, 100)}%`,
                            background: reached ? "#34d399" : "#38bdf8",
                            transition: "width 0.4s",
                          }} />
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ color: reached ? "#34d399" : "#7dd3fc", fontFamily: "'DM Mono',monospace", fontSize: 15, fontWeight: 600 }}>
                          {d.ml > 0 ? `${(d.ml / 1000).toFixed(2)}L` : "—"}
                        </span>
                        {reached && <p style={{ color: "#34d399", fontSize: 10 }}>✓ goal</p>}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        )}
      </div>
    </>
  );
}
