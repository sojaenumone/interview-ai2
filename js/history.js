function HistoryScreen({ user, onBack }) {
  const C = useTheme();
  const [history, setHistory] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter] = useState("전체");

  useEffect(() => { setHistory(stGet(`history:${user.email}`) || []); }, []);

  if (!history) return (
    <div style={{ height:"100vh", background:C.bg, display:"flex", alignItems:"center", justifyContent:"center", color:C.textMuted }}>불러오는 중...</div>
  );

  const sorted = [...history].sort((a,b) => b.date - a.date);
  const jobs = ["전체", ...new Set(sorted.map(h => h.job))];
  const filtered = filter==="전체" ? sorted : sorted.filter(h => h.job===filter);

  return (
    <div style={{ minHeight:"100vh", background:C.bg, color:C.text }}>
      <div style={{ background:C.bgCard, borderBottom:`1px solid ${C.border}`, padding:"0 32px", height:60, display:"flex", alignItems:"center", gap:14, boxShadow:"0 1px 8px rgba(124,58,237,0.07)" }}>
        <button onClick={onBack} style={{ background:"transparent", border:`1px solid ${C.border}`, color:C.textMuted, padding:"7px 14px", borderRadius:9, cursor:"pointer", fontSize:13 }}>← 돌아가기</button>
        <span style={{ fontWeight:700, fontSize:16, color:C.text }}>📂 면접 히스토리</span>
        <span style={{ fontSize:13, color:C.textDim }}>{user.name}님 · {sorted.length}회</span>
      </div>

      <div style={{ maxWidth:760, margin:"0 auto", padding:"28px 24px" }}>
        {sorted.length > 0 && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:24 }}>
            {[
              ["총 연습", `${sorted.length}회`, C.accent],
              ["전체 평균", (sorted.reduce((a,h)=>a+h.avg,0)/sorted.length).toFixed(1), C.gold],
              ["최고 점수", Math.max(...sorted.map(h=>h.avg)).toFixed(1), C.green]
            ].map(([l,v,c]) => (
              <div key={l} style={{ background:C.bgCard, borderRadius:14, padding:"18px 20px", border:`1px solid ${C.border}`, boxShadow:"0 2px 8px rgba(124,58,237,0.05)" }}>
                <div style={{ fontSize:22, fontWeight:800, color:c }}>{v}</div>
                <div style={{ fontSize:12, color:C.textMuted, marginTop:4 }}>{l}</div>
              </div>
            ))}
          </div>
        )}

        {jobs.length > 2 && (
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:20 }}>
            {jobs.map(j => (
              <button key={j} onClick={() => setFilter(j)}
                style={{ padding:"6px 14px", borderRadius:20, border:`1px solid ${filter===j?C.accent:C.border}`, background:filter===j?`${C.accent}15`:"transparent", color:filter===j?C.accent:C.textMuted, fontSize:12, cursor:"pointer" }}>
                {j}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div style={{ textAlign:"center", padding:60, color:C.textDim }}>
            <div style={{ fontSize:40, marginBottom:12 }}>📋</div>
            <div>아직 기록이 없어요</div>
          </div>
        ) : filtered.map((h, i) => {
          const g = gradeInfo(h.avg, C);
          const isOpen = expanded===i;
          return (
            <div key={i} style={{ background:C.bgCard, borderRadius:16, marginBottom:12, border:`1px solid ${isOpen?C.accent+"60":C.border}`, overflow:"hidden", boxShadow:"0 2px 8px rgba(124,58,237,0.05)" }}>
              <div onClick={() => setExpanded(isOpen?null:i)}
                style={{ padding:"18px 22px", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center", background:isOpen?`${C.accent}06`:"transparent" }}>
                <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                  <div style={{ width:38, height:38, borderRadius:10, background:`${C.accent}10`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>{g.emoji}</div>
                  <div>
                    <div style={{ fontWeight:700, fontSize:14, color:C.text }}>{h.job}</div>
                    <div style={{ fontSize:12, color:C.textDim, marginTop:2 }}>{new Date(h.date).toLocaleDateString("ko-KR",{year:"numeric",month:"long",day:"numeric",hour:"2-digit",minute:"2-digit"})}</div>
                  </div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ display:"flex", gap:4 }}>
                    {h.scores.map((s,j) => {
                      const c = scoreColor(s,C);
                      return <div key={j} style={{ width:26, height:26, borderRadius:6, background:`${c}15`, border:`1px solid ${c}40`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:c }}>{s}</div>;
                    })}
                  </div>
                  <ScorePill score={h.avg} C={C} large/>
                  <span style={{ color:C.textDim, fontSize:14, display:"inline-block", transform:isOpen?"rotate(180deg)":"none", transition:"transform 0.2s" }}>▾</span>
                </div>
              </div>
              {isOpen && (
                <div style={{ borderTop:`1px solid ${C.border}`, padding:"20px 22px", display:"flex", flexDirection:"column", gap:18 }}>
                  {(h.results||[]).map((r,j) => (
                    <div key={j} style={{ borderLeft:`3px solid ${scoreColor(r.score,C)}`, paddingLeft:14 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                        <span style={{ fontSize:11, fontWeight:700, color:C.accent }}>Q{j+1}</span>
                        <ScorePill score={r.score} C={C}/>
                      </div>
                      <div style={{ fontSize:13, fontWeight:600, color:C.text, marginBottom:7 }}>{r.question}</div>
                      <div style={{ fontSize:12, color:C.textMuted, background:`${C.accent}05`, borderRadius:8, padding:"8px 12px", marginBottom:7 }}>
                        <span style={{ color:C.textDim, fontSize:11 }}>내 답변 </span>{r.answer}
                      </div>
                      <div style={{ fontSize:12, color:"#4f46e5", background:"#eef2ff", borderRadius:8, padding:"8px 12px", whiteSpace:"pre-wrap", lineHeight:1.65, border:"1px solid rgba(99,102,241,0.2)" }}>
                        <div style={{ fontSize:10, fontWeight:700, marginBottom:4, textTransform:"uppercase", letterSpacing:.5 }}>AI 피드백</div>
                        {r.feedback}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}