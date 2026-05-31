function AuthScreen({ onAuth }) {
  const C = useTheme();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const inp = {
    width:"100%", padding:"13px 16px", background:`${C.accent}08`,
    border:`1.5px solid ${C.border}`, borderRadius:12, color:C.text,
    fontSize:14, outline:"none", boxSizing:"border-box"
  };

  const submit = () => {
    setErr("");
    if (!email || !pw || (mode==="signup" && !name)) { setErr("모든 항목을 입력해주세요."); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setErr("올바른 이메일을 입력하세요."); return; }
    if (pw.length < 6) { setErr("비밀번호는 6자 이상이어야 합니다."); return; }
    setLoading(true);
    const users = stGet("users") || {};
    if (mode === "login") {
      const u = users[email];
      if (!u) { setErr("가입되지 않은 이메일입니다."); setLoading(false); return; }
      if (u.pw !== pw) { setErr("비밀번호가 올바르지 않습니다."); setLoading(false); return; }
      onAuth({ email, name:u.name, joinedAt:u.joinedAt });
    } else {
      if (users[email]) { setErr("이미 가입된 이메일입니다."); setLoading(false); return; }
      users[email] = { name, pw, joinedAt:Date.now() };
      stSet("users", users);
      onAuth({ email, name, joinedAt:Date.now() });
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight:"100vh", background:C.bg, display:"flex", overflow:"hidden" }}>
      {/* 왼쪽 브랜딩 */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", justifyContent:"center", padding:"60px 80px", background:"linear-gradient(135deg,#ede9fe,#ddd6fe)", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:-100, left:-100, width:400, height:400, borderRadius:"50%", background:"radial-gradient(circle,rgba(139,92,246,0.2) 0%,transparent 70%)", pointerEvents:"none" }}/>
        <div style={{ position:"relative", zIndex:1 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:48 }}>
            <div style={{ width:44, height:44, borderRadius:12, background:"linear-gradient(135deg,#7c3aed,#5b21b6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>🎤</div>
            <span style={{ fontSize:20, fontWeight:800, color:"#1e1b4b" }}>InterviewAI</span>
          </div>
          <h1 style={{ fontSize:42, fontWeight:800, color:"#1e1b4b", lineHeight:1.15, margin:"0 0 20px" }}>
            AI와 함께하는<br/><span style={{ color:"#7c3aed" }}>완벽한 면접 준비</span>
          </h1>
          <p style={{ fontSize:16, color:"#4c1d95", lineHeight:1.7, margin:"0 0 36px", maxWidth:400 }}>
            직업별 맞춤 질문, 실시간 AI 피드백, 상세 점수 분석까지. 면접 성공률을 높이세요.
          </p>
          {[
            ["🎯","맞춤형 면접 질문","직업별 최적화된 질문 자동 생성"],
            ["💬","실시간 AI 피드백","답변 분석 및 개선 방향 제시"],
            ["📊","성장 트래킹","히스토리와 점수 추이 시각화"]
          ].map(([e,t,d]) => (
            <div key={t} style={{ display:"flex", gap:14, alignItems:"flex-start", marginBottom:18 }}>
              <div style={{ width:36, height:36, borderRadius:10, background:"rgba(124,58,237,0.15)", border:"1px solid rgba(124,58,237,0.3)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>{e}</div>
              <div>
                <div style={{ fontSize:14, fontWeight:600, color:"#1e1b4b", marginBottom:2 }}>{t}</div>
                <div style={{ fontSize:13, color:"#4c1d95" }}>{d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 오른쪽 폼 */}
      <div style={{ width:460, display:"flex", alignItems:"center", justifyContent:"center", padding:40, background:C.bg }}>
        <div style={{ width:"100%", maxWidth:380 }}>
          <h2 style={{ fontSize:26, fontWeight:700, color:C.text, margin:"0 0 6px" }}>
            {mode==="login" ? "다시 오셨군요 👋" : "계정 만들기"}
          </h2>
          <p style={{ fontSize:14, color:C.textMuted, margin:"0 0 24px" }}>
            {mode==="login" ? "계속하려면 로그인하세요" : "무료로 시작하세요"}
          </p>

          {/* 탭 */}
          <div style={{ display:"flex", background:`${C.accent}08`, border:`1px solid ${C.border}`, borderRadius:12, padding:4, marginBottom:24 }}>
            {["login","signup"].map(m => (
              <button key={m} onClick={() => { setMode(m); setErr(""); }}
                style={{ flex:1, padding:"9px", borderRadius:9, border:"none", cursor:"pointer", fontSize:14, fontWeight:600, background:mode===m?"#7c3aed":"transparent", color:mode===m?"#fff":C.textMuted }}>
                {m==="login" ? "로그인" : "회원가입"}
              </button>
            ))}
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {mode==="signup" && (
              <input style={inp} placeholder="이름" value={name} onChange={e => { setName(e.target.value); setErr(""); }}/>
            )}
            <input style={inp} placeholder="이메일" type="email" value={email} onChange={e => { setEmail(e.target.value); setErr(""); }}/>
            <input style={inp} placeholder="비밀번호" type="password" value={pw}
              onChange={e => { setPw(e.target.value); setErr(""); }}
              onKeyDown={e => e.key==="Enter" && submit()}/>
            {err && (
              <div style={{ color:C.red, fontSize:13, padding:"8px 12px", background:`${C.red}10`, borderRadius:8, border:`1px solid ${C.red}30` }}>{err}</div>
            )}
            <button onClick={submit} disabled={loading}
              style={{ padding:"14px", background:"linear-gradient(135deg,#7c3aed,#5b21b6)", border:"none", borderRadius:12, color:"#fff", fontWeight:700, fontSize:15, cursor:"pointer", opacity:loading?.7:1, boxShadow:"0 4px 20px rgba(124,58,237,0.3)", marginTop:4 }}>
              {loading ? "처리 중..." : mode==="login" ? "로그인" : "회원가입"}
            </button>
            <button onClick={() => onAuth({ email:"guest", name:"게스트", joinedAt:Date.now() })}
              style={{ padding:"13px", background:"transparent", border:`1px solid ${C.border}`, borderRadius:12, color:C.textMuted, fontWeight:600, fontSize:14, cursor:"pointer" }}>
              🚀 게스트로 시작하기
            </button>
          </div>

          <p style={{ textAlign:"center", marginTop:18, fontSize:13, color:C.textMuted }}>
            {mode==="login" ? "계정이 없으신가요?" : "이미 계정이 있으신가요?"}{" "}
            <span onClick={() => { setMode(mode==="login"?"signup":"login"); setErr(""); }}
              style={{ color:C.accent, fontWeight:600, cursor:"pointer" }}>
              {mode==="login" ? "회원가입" : "로그인"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}