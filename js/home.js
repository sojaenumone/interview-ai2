function HomeScreen({ user, history, onStart, onHistory, onProfile, onLogout }) {
  const C = useTheme();
  const [jobInput, setJobInput] = useState("");
  const [difficulty, setDifficulty] = useState("보통");
  const [interviewType, setInterviewType] = useState("종합");
  const [qCount, setQCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [themeLabel, setThemeLabel] = useState(_theme);
  useEffect(() => { _listeners.add(setThemeLabel); return () => _listeners.delete(setThemeLabel); }, []);

  const JOBS = ["소프트웨어 엔지니어","프론트엔드 개발자","백엔드 개발자","데이터 분석가","UX 디자이너","PM","마케터","영업 담당자","간호사","회계사","교사","컨설턴트"];
  const TYPES = ["종합","기술","인성","상황(STAR)","압박"];
  const DIFFS = ["쉬움","보통","어려움","실전"];
  const DIFF_COLORS = [C.green, C.blue, C.gold, C.red];

  const totalSessions = history.length;
  const avgScore = history.length ? Math.round(history.reduce((a,h)=>a+h.avg,0)/history.length*10)/10 : 0;
  const bestScore = history.length ? Math.max(...history.map(h=>h.avg)) : 0;

  const handleStart = async () => {
    if (!jobInput.trim()) return;
    setLoading(true);
    await onStart({ job:jobInput, difficulty, interviewType, qCount });
    setLoading(false);
  };

  const navBtn = { padding:"7px 14px", background:"transparent", border:`1px solid ${C.border}`, borderRadius:9, color:C.textMuted, fontSize:13, cursor:"pointer" };

  return (
    <div style={{ minHeight:"100vh", background:C.bg, color:C.text }}>
      {/* 네비게이션 */}
      <nav style={{ background:C.bgCard, borderBottom:`1px solid ${C.border}`, padding:"0 32px", height:64, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100, boxShadow:"0 1px 8px rgba(124,58,237,0.07)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:34, height:34, borderRadius:9, background:"linear-gradient(135deg,#7c3aed,#5b21b6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:17 }}>🎤</div>
          <span style={{ fontWeight:800, fontSize:16, color:C.text }}>InterviewAI</span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <button style={navBtn} onClick={onHistory}>📂 히스토리</button>
          <button style={navBtn} onClick={onProfile}>👤 프로필</button>
          <button onClick={toggleTheme} style={{ ...navBtn, width:38, height:38, padding:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:17 }}>
            {themeLabel==="dark" ? "☀️" : "🌙"}
          </button>
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 14px", background:`${C.accent}08`, border:`1px solid ${C.border}`, borderRadius:20, cursor:"pointer" }} onClick={onProfile}>
            <Avatar name={user.name} size={26}/>
            <span style={{ fontSize:13, fontWeight:600, color:C.text }}>{user.name}</span>
          </div>
          <button onClick={onLogout} style={navBtn}>로그아웃</button>
        </div>
      </nav>

      <div style={{ maxWidth:1100, margin:"0 auto", padding:"40px 24px" }}>
        {/* 통계 카드 */}
        {totalSessions > 0 && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:36 }}>
            {[
              [`${totalSessions}회`,"총 연습 횟수","🎯",C.accent],
              [avgScore||"-","평균 점수","📊",C.blue],
              [bestScore||"-","최고 점수","🏆",C.gold],
              [`${new Set(history.map(h=>h.job)).size}개`,"연습한 직업","💼",C.green]
            ].map(([v,l,ic,col]) => (
              <div key={l} style={{ background:C.bgCard, borderRadius:16, padding:"20px 22px", border:`1px solid ${C.border}`, boxShadow:"0 2px 12px rgba(124,58,237,0.06)" }}>
                <div style={{ fontSize:22, marginBottom:8 }}>{ic}</div>
                <div style={{ fontSize:26, fontWeight:800, color:col, marginBottom:4 }}>{v}</div>
                <div style={{ fontSize:13, color:C.textMuted }}>{l}</div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:24 }}>
          {/* 메인 카드 */}
          <div style={{ background:C.bgCard, borderRadius:24, padding:"36px 40px", border:`1px solid ${C.border}`, boxShadow:"0 2px 16px rgba(124,58,237,0.07)" }}>
            <h2 style={{ fontSize:24, fontWeight:800, margin:"0 0 6px", color:C.text }}>면접 리허설 시작</h2>
            <p style={{ fontSize:14, color:C.textMuted, margin:"0 0 28px" }}>직업과 옵션을 선택하고 AI 면접을 시작하세요</p>

            <label style={{ fontSize:12, fontWeight:600, color:C.textMuted, letterSpacing:.5, textTransform:"uppercase", display:"block", marginBottom:8 }}>직업명</label>
            <div style={{ display:"flex", gap:10, marginBottom:20 }}>
              <input value={jobInput} onChange={e => setJobInput(e.target.value)}
                onKeyDown={e => e.key==="Enter" && handleStart()}
                placeholder="예: 프론트엔드 개발자, 간호사, PM..."
                style={{ flex:1, padding:"13px 16px", background:C.bg, border:`1.5px solid ${C.border}`, borderRadius:12, color:C.text, fontSize:15, outline:"none" }}/>
              <button onClick={handleStart} disabled={loading||!jobInput.trim()}
                style={{ padding:"13px 24px", background:"linear-gradient(135deg,#7c3aed,#5b21b6)", border:"none", borderRadius:12, color:"#fff", fontWeight:700, fontSize:15, cursor:loading||!jobInput.trim()?"not-allowed":"pointer", opacity:loading||!jobInput.trim()?0.5:1, whiteSpace:"nowrap", boxShadow:"0 4px 20px rgba(124,58,237,0.3)" }}>
                {loading ? "생성 중..." : "시작하기 →"}
              </button>
            </div>

            <div style={{ marginBottom:28 }}>
              <div style={{ fontSize:12, color:C.textDim, marginBottom:10 }}>빠른 선택</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
                {JOBS.map(j => (
                  <button key={j} onClick={() => setJobInput(j)}
                    style={{ padding:"6px 13px", background:jobInput===j?`${C.accent}15`:`${C.accent}05`, border:`1px solid ${jobInput===j?C.accent:C.border}`, borderRadius:20, color:jobInput===j?C.accent:C.textMuted, fontSize:12, cursor:"pointer" }}>
                    {j}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16 }}>
              {[
                ["면접 유형", TYPES, interviewType, setInterviewType, null],
                ["난이도", DIFFS, difficulty, setDifficulty, DIFF_COLORS],
                ["질문 수", [3,5,7,10].map(n=>n+"개"), qCount+"개", v=>setQCount(parseInt(v)), null]
              ].map(([label, opts, val, setter, cols]) => (
                <div key={label}>
                  <label style={{ fontSize:12, fontWeight:600, color:C.textMuted, letterSpacing:.5, textTransform:"uppercase", display:"block", marginBottom:8 }}>{label}</label>
                  <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                    {opts.map((o, i) => {
                      const active = val===o;
                      const col = cols ? cols[i] : C.accent;
                      return (
                        <button key={o} onClick={() => setter(o)}
                          style={{ padding:"9px 12px", background:active?`${col}20`:`${C.accent}03`, border:`1px solid ${active?col+"80":C.border}`, borderRadius:9, color:active?col:C.textMuted, fontSize:13, cursor:"pointer", textAlign:"left" }}>
                          {o}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 사이드 카드 */}
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            <div style={{ background:C.bgCard, borderRadius:20, padding:24, border:`1px solid ${C.border}`, flex:1, boxShadow:"0 2px 12px rgba(124,58,237,0.06)" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
                <span style={{ fontSize:15, fontWeight:700, color:C.text }}>최근 기록</span>
                <button onClick={onHistory} style={{ fontSize:12, color:C.accent, background:"none", border:"none", cursor:"pointer" }}>전체 보기 →</button>
              </div>
              {history.length === 0 ? (
                <div style={{ textAlign:"center", padding:"30px 0", color:C.textDim }}>
                  <div style={{ fontSize:32, marginBottom:8 }}>📋</div>
                  <div style={{ fontSize:13 }}>아직 기록이 없어요</div>
                </div>
              ) : history.slice(-4).reverse().map((h, i) => (
                <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:i<3?`1px solid ${C.border}`:"none" }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, color:C.text }}>{h.job}</div>
                    <div style={{ fontSize:11, color:C.textDim, marginTop:2 }}>{new Date(h.date).toLocaleDateString("ko-KR",{month:"short",day:"numeric"})}</div>
                  </div>
                  <ScorePill score={h.avg} C={C}/>
                </div>
              ))}
            </div>

            <div style={{ background:C.bgCard, borderRadius:20, padding:24, border:`1px solid ${C.border}`, boxShadow:"0 2px 12px rgba(124,58,237,0.06)" }}>
              <div style={{ fontSize:15, fontWeight:700, marginBottom:14, color:C.text }}>💡 면접 팁</div>
              {[
                ["STAR 기법 활용","상황-과제-행동-결과 구조로 답변하세요"],
                ["구체적 숫자 제시","경험을 수치로 표현하면 설득력이 높아요"],
                ["역질문 준비","면접관에게 던질 질문을 미리 준비하세요"]
              ].map(([t,d]) => (
                <div key={t} style={{ marginBottom:12 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:C.accent, marginBottom:3 }}>{t}</div>
                  <div style={{ fontSize:12, color:C.textMuted, lineHeight:1.5 }}>{d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}