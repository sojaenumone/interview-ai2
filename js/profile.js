function ProfileScreen({ user, history, onBack }) {
  const C = useTheme();
  const total = history.length;
  const avg = total ? (history.reduce((a,h)=>a+h.avg,0)/total).toFixed(1) : "-";
  const best = total ? Math.max(...history.map(h=>h.avg)).toFixed(1) : "-";
  const jobMap = {};
  history.forEach(h => { jobMap[h.job] = (jobMap[h.job]||0)+1; });
  const topJob = Object.entries(jobMap).sort((a,b)=>b[1]-a[1])[0];
  const recent = history.slice(-6).map(h => h.avg);

  return (
    <div style={{ minHeight:"100vh", background:C.bg, color:C.text }}>
      <div style={{ background:C.bgCard, borderBottom:`1px solid ${C.border}`, padding:"0 32px", height:60, display:"flex", alignItems:"center", gap:14, boxShadow:"0 1px 8px rgba(124,58,237,0.07)" }}>
        <button onClick={onBack} style={{ background:"transparent", border:`1px solid ${C.border}`, color:C.textMuted, padding:"7px 14px", borderRadius:9, cursor:"pointer", fontSize:13 }}>← 돌아가기</button>
        <span style={{ fontWeight:700, fontSize:16, color:C.text }}>👤 프로필</span>
      </div>

      <div style={{ maxWidth:600, margin:"0 auto", padding:"36px 24px" }}>
        <div style={{ background:C.bgCard, borderRadius:24, padding:"36px", marginBottom:20, border:`1px solid ${C.border}`, textAlign:"center", boxShadow:"0 4px 24px rgba(124,58,237,0.08)" }}>
          <Avatar name={user.name} size={72}/>
          <div style={{ fontSize:22, fontWeight:800, marginTop:16, marginBottom:4, color:C.text }}>{user.name}</div>
          <div style={{ fontSize:14, color:C.textMuted, marginBottom:4 }}>{user.email==="guest" ? "게스트 계정" : user.email}</div>
          <div style={{ fontSize:12, color:C.textDim }}>가입일 {new Date(user.joinedAt||Date.now()).toLocaleDateString("ko-KR")}</div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:20 }}>
          {[
            ["🎯 총 연습 횟수", `${total}회`, C.accent],
            ["📊 전체 평균", avg, C.blue],
            ["🏆 최고 점수", best, C.gold],
            ["💼 연습 직업", `${Object.keys(jobMap).length}개`, C.green]
          ].map(([l,v,c]) => (
            <div key={l} style={{ background:C.bgCard, borderRadius:16, padding:"20px", border:`1px solid ${C.border}`, boxShadow:"0 2px 8px rgba(124,58,237,0.05)" }}>
              <div style={{ fontSize:12, color:C.textMuted, marginBottom:8 }}>{l}</div>
              <div style={{ fontSize:28, fontWeight:800, color:c }}>{v}</div>
            </div>
          ))}
        </div>

        {topJob && (
          <div style={{ background:C.bgCard, borderRadius:16, padding:"20px 24px", border:`1px solid ${C.border}`, marginBottom:20 }}>
            <div style={{ fontSize:13, color:C.textMuted, marginBottom:6 }}>가장 많이 연습한 직업</div>
            <div style={{ fontSize:17, fontWeight:700, color:C.text }}>💼 {topJob[0]} <span style={{ fontSize:13, color:C.textDim }}>({topJob[1]}회)</span></div>
          </div>
        )}

        {recent.length > 0 && (
          <div style={{ background:C.bgCard, borderRadius:16, padding:"20px 24px", border:`1px solid ${C.border}` }}>
            <div style={{ fontSize:13, fontWeight:700, marginBottom:14, color:C.text }}>최근 점수 추이</div>
            <div style={{ display:"flex", alignItems:"flex-end", gap:8, height:60 }}>
              {recent.map((s,i) => {
                const c = scoreColor(s,C);
                return (
                  <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                    <div style={{ fontSize:10, color:c, fontWeight:700 }}>{s}</div>
                    <div style={{ width:"100%", height:`${(s/10)*100}%`, background:`linear-gradient(180deg,${c},${c}60)`, borderRadius:4, minHeight:4 }}/>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}