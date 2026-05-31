const { useState, useEffect, useRef, useCallback } = React;

/* ── 테마 ── */
const LIGHT = {
  bg:"#f8f7ff", bgCard:"#ffffff", border:"rgba(124,58,237,0.15)",
  accent:"#7c3aed", accent2:"#5b21b6", accentGlow:"rgba(124,58,237,0.25)",
  gold:"#d97706", text:"#1e1b4b", textMuted:"#6b7280", textDim:"#9ca3af",
  green:"#059669", red:"#dc2626", blue:"#2563eb",
};
const DARK = {
  bg:"#0a0a0f", bgCard:"#12121a", border:"rgba(255,255,255,0.08)",
  accent:"#8b5cf6", accent2:"#6d28d9", accentGlow:"rgba(139,92,246,0.3)",
  gold:"#f59e0b", text:"#f1f5f9", textMuted:"#94a3b8", textDim:"#475569",
  green:"#10b981", red:"#ef4444", blue:"#3b82f6",
};

let _theme = "light";
const _listeners = new Set();

function useTheme() {
  const [t, setT] = useState(_theme);
  useEffect(() => { _listeners.add(setT); return () => _listeners.delete(setT); }, []);
  return _theme === "dark" ? DARK : LIGHT;
}

function toggleTheme() {
  _theme = _theme === "dark" ? "light" : "dark";
  _listeners.forEach(f => f(_theme));
}

/* ── localStorage ── */
const stGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

/* ── 유틸 함수 ── */
const scoreColor = (s, C) => s >= 8 ? C.green : s >= 6 ? C.gold : C.red;
const gradeInfo = (avg, C) => avg >= 8.5
  ? { label:"우수", emoji:"🏆", color:C.green }
  : avg >= 7 ? { label:"양호", emoji:"👍", color:C.gold }
  : avg >= 5 ? { label:"보통", emoji:"💪", color:C.accent }
  : { label:"노력 필요", emoji:"📚", color:C.red };

const fmtTime = s => `${Math.floor(s/60)}분 ${s%60}초`;

/* ── Gemini API ── */
async function callAI(prompt) {
  const res = await fetch(GEMINI_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  if (!res.ok) throw new Error(`API 오류: ${res.status}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

/* ── 공통 컴포넌트 ── */
function Avatar({ name, size=36 }) {
  const cols = ["#8b5cf6","#3b82f6","#10b981","#f59e0b","#ef4444","#ec4899"];
  const c = cols[(name?.charCodeAt(0)||0) % cols.length];
  return React.createElement('div', {
    style: { width:size, height:size, borderRadius:"50%", background:`linear-gradient(135deg,${c},${c}99)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.4, fontWeight:700, color:"#fff", flexShrink:0 }
  }, name?.[0]?.toUpperCase()||"?");
}

function ScorePill({ score, C, large }) {
  const c = scoreColor(score, C);
  return React.createElement('span', {
    style: { background:`${c}20`, border:`1px solid ${c}50`, color:c, borderRadius:20, padding:large?"5px 14px":"3px 10px", fontSize:large?15:12, fontWeight:700, display:"inline-flex", alignItems:"center", gap:4 }
  }, score, React.createElement('span', { style:{ opacity:.6, fontSize:large?12:10 } }, "/10"));
}

function Dots({ C }) {
  return React.createElement('div', { style:{ display:"flex", gap:6, padding:"8px 4px" } },
    [0,1,2].map(i => React.createElement('div', { key:i, style:{ width:8, height:8, borderRadius:"50%", background:C.accent, animation:`bounce 1.2s ${i*.2}s ease-in-out infinite` } }))
  );
}

const SCREENS = { AUTH:"auth", HOME:"home", INTERVIEW:"interview", REPORT:"report", HISTORY:"history", PROFILE:"profile" };