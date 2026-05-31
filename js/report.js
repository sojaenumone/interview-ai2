function ReportScreen({ user, config, results, totalTime, onHome, onRetry, onHistory }) {
  const C = useTheme();
  const avg = results.length ? Math.round(results.reduce((a,r)=>a+r.score,0)/results.length*10)/10 : 0;
  const g = gradeInfo(avg, C);

  return (
    <div style={{ minHeight:"100vh", background:C.bg, color:C.text, padding:"40px 24px" }}>
      <div style={{ maxWidth:760, margin:"0 auto" }}>
        <div style={{ background:C.bgCard, borderRadius:24, padding:"40px", marginBottom:24, border:`1px solid ${C.border}`, textAlign:"center", boxShadow:"0 4px 24px rgba(124,58,237,0.08)" }}>
          <div style={{ fontSize:56, marginBottom:12 }}>{g.emoji}</div>
          <h1 style={{ fontSize:28, fontWeight:800, margin:"0 0 8px", color:C.text }}>면접 리허설 완료!</h1>
          <p style={{ color:C.textMuted, fontSize:15, margin:"0 0 20px" }}>{user.name}님의 <strong style={{ color:C.accent }}>{config.job}</strong> 면접 결과</p>
          {user.email!=="guest" && <p style={{ fontSize:12, color:C.accent, margin:"0 0 16px" }}>✅ 히스토리에 저장됨</p>}
          <div style={{ display:"inline-grid", gridTemplateColumns:"repeat(3,1fr)", gap:24, background:`${C.accent}06`, borderRadius:16, padding:"20px 32px", border:`1px solid ${C.border}` }}>
            {[["평균 점수",avg,g.color],["소요 시간",fmtTime(totalTime),C.blue],["완료 질문",`${results.length}개`,C.accent]].map(([l,v,c]) => (
              <div key={l}>
                <div style={{ fontSize:26, fontWeight:800, color:c, marginBottom:4 }}>{v}</div>
                <div style={{ fontSize:12, color:C.textMuted }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop:20, height:8, background:`${C.accent}15`, borderRadius:4, overflow:"hidden" }}>
            <div style={{ width:`${avg*10}%`, height:"100%", background:`linear-gradient(90deg,${g.color},${g.color}80)`, borderRadius:4 }}/>
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", marginTop:6, fontSize:11, color:C.textDim }}>
            <span>0</span><span style={{ color:g.color, fontWeight:700 }}>{g.label}</span><span>10</span>
          </div>
        </div>

        <div style={{ background:C.bgCard, borderRadius:24, padding:"28px 32px", marginBottom:24, border:`1px solid ${C.border}`, boxShadow:"0 2px 16px rgba(124,58,237,0.06)" }}>
          <h2 style={{ fontSize:17, fontWeight:700, margin:"0 0 22px", color:C.text }}>📋 질문별 상세 결과</h2>
          <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
            {results.map((r,i) => (
              <div key={i} style={{ borderLeft:`3px solid ${scoreColor(r.score,C)}`, paddingLeft:18 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                  <span style={{ fontSize:12, fontWeight:700, color:C.accent }}>Q{i+1}</span>
                  <ScorePill score={r.score} C={C}/>
                </div>
                <div style={{ fontSize:14, fontWeight:600, color:C.text, marginBottom:8 }}>{r.question}</div>
                <div style={{ fontSize:13, color:C.textMuted, background:`${C.accent}06`, borderRadius:9, padding:"10px 14px", marginBottom:8, borderLeft:`2px solid ${C.border}` }}>
                  <span style={{ color:C.textDim, fontSize:11, fontWeight:600 }}>내 답변 </span>{r.answer}
                </div>
                <div style={{ fontSize:13, color:"#4f46e5", background:"#eef2ff", borderRadius:9, padding:"10px 14px", whiteSpace:"pre-wrap", lineHeight:1.65, border:"1px solid rgba(99,102,241,0.2)" }}>
                  <div style={{ fontSize:11, fontWeight:700, marginBottom:5, textTransform:"uppercase", letterSpacing:.5 }}>AI 피드백</div>
                  {r.feedback}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display:"flex", gap:12 }}>
          {user.email!=="guest" && (
            <button onClick={onHistory} style={{ flex:1, padding:"14px", background:C.bgCard, border:`1px solid ${C.border}`, borderRadius:12, color:C.textMuted, fontWeight:700, fontSize:14, cursor:"pointer" }}>📂 히스토리</button>
          )}
          <button onClick={onHome} style={{ flex:1, padding:"14px", background:C.bgCard, border:`1px solid ${C.border}`, borderRadius:12, color:C.text, fontWeight:700, fontSize:14, cursor:"pointer" }}>🏠 홈으로</button>
          <button onClick={onRetry} style={{ flex:1, padding:"14px", background:"linear-gradient(135deg,#7c3aed,#5b21b6)", border:"none", borderRadius:12, color:"#fff", fontWeight:700, fontSize:14, cursor:"pointer", boxShadow:"0 4px 20px rgba(124,58,237,0.3)" }}>🔄 다시 연습</button>
        </div>
      </div>
    </div>
  );
}