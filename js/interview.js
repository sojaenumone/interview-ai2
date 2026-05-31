function InterviewScreen({ user, config, onFinish, onExit }) {
  const C = useTheme();
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [messages, setMessages] = useState([]);
  const [results, setResults] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [camError, setCamError] = useState(false);
  const [timer, setTimer] = useState(0);
  const [phase, setPhase] = useState("loading");

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);
  const timerRef = useRef(null);
  const resultsRef = useRef([]);
  const timerValRef = useRef(0);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages]);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const raw = await callAI(
          `면접 전문가입니다. 다음 조건에 맞는 면접 질문 ${config.qCount}개를 JSON 배열로만 반환하세요. 다른 텍스트 없이 순수 JSON 배열만. 예: ["질문1","질문2"]\n직업: ${config.job}\n유형: ${config.interviewType}\n난이도: ${config.difficulty}`
        );
        const qs = JSON.parse(raw.replace(/```json|```/g,"").trim());
        setQuestions(qs);
        setMessages([{ role:"ai", type:"question", content:qs[0], qIdx:0 }]);
        setPhase("active");
        timerRef.current = setInterval(() => {
          timerValRef.current += 1;
          setTimer(t => t+1);
        }, 1000);
      } catch(e) {
        console.error(e);
        setPhase("error");
      }
    })();
  }, []);

  const fmtTimerDisplay = s => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  const toggleCam = async () => {
    if (camOn) {
      streamRef.current?.getTracks().forEach(t => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setCamOn(false);
    } else {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video:true });
        streamRef.current = s;
        if (videoRef.current) videoRef.current.srcObject = s;
        setCamOn(true);
        setCamError(false);
      } catch { setCamError(true); }
    }
  };

  const toggleVoice = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Chrome 브라우저에서 지원됩니다."); return; }
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const r = new SR();
    r.lang = "ko-KR"; r.continuous = true; r.interimResults = false;
    r.onresult = e => setInput(p => p+" "+Array.from(e.results).map(x=>x[0].transcript).join(" "));
    r.onend = () => setListening(false);
    r.start();
    recognitionRef.current = r;
    setListening(true);
  }, [listening]);

  const sendAnswer = async () => {
    if (!input.trim() || loading) return;
    const answer = input.trim();
    setInput("");
    if (listening) { recognitionRef.current?.stop(); setListening(false); }

    const newMsgs = [...messages, { role:"user", content:answer }];
    setMessages(newMsgs);
    setLoading(true);

    try {
      const raw = await callAI(
        `당신은 면접 코치입니다. 아래 답변에 대해 JSON 형식으로만 응답하세요. 다른 텍스트 없이 순수 JSON만.\n형식: {"score": 숫자(1~10), "feedback": "✅ 잘한 점:\\n...\\n💡 개선할 점:\\n...\\n⭐ 총평: ..."}\n직업: ${config.job} / 유형: ${config.interviewType} / 난이도: ${config.difficulty}\n질문: ${questions[currentQ]}\n답변: ${answer}`
      );

      let score = 7; let feedback = raw;
      try {
        const p = JSON.parse(raw.replace(/```json|```/g,"").trim());
        score = p.score;
        feedback = p.feedback;
      } catch {}

      const newResult = { question:questions[currentQ], answer, feedback, score };
      resultsRef.current = [...resultsRef.current, newResult];
      setResults([...resultsRef.current]);

      const next = currentQ + 1;
      const updated = [...newMsgs, { role:"ai", type:"feedback", content:feedback, score }];

      if (next < questions.length) {
        updated.push({ role:"ai", type:"question", content:questions[next], qIdx:next });
        setCurrentQ(next);
      } else {
        clearInterval(timerRef.current);
        updated.push({ role:"ai", type:"done", content:"🎉 모든 질문 완료! 결과를 분석하는 중..." });
        setPhase("done");
        setTimeout(() => onFinish(resultsRef.current, timerValRef.current), 1500);
      }
      setMessages(updated);
    } catch {
      setMessages(m => [...m, { role:"ai", type:"feedback", content:"오류가 발생했습니다. 다시 시도해주세요.", score:null }]);
    }
    setLoading(false);
  };

  const progress = questions.length ? Math.round((currentQ/questions.length)*100) : 0;

  if (phase==="loading") return (
    <div style={{ height:"100vh", background:C.bg, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:20 }}>
      <div style={{ width:56, height:56, borderRadius:16, background:"linear-gradient(135deg,#7c3aed,#5b21b6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28 }}>🎤</div>
      <div style={{ fontSize:18, fontWeight:700, color:C.text }}>면접 질문 준비 중...</div>
      <Dots C={C}/>
    </div>
  );

  if (phase==="error") return (
    <div style={{ height:"100vh", background:C.bg, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:16 }}>
      <div style={{ fontSize:48 }}>⚠️</div>
      <div style={{ fontSize:18, fontWeight:700, color:C.text }}>질문 생성 실패</div>
      <div style={{ fontSize:14, color:C.textMuted }}>API 키를 확인하고 다시 시도해주세요.</div>
      <button onClick={onExit} style={{ padding:"12px 24px", background:"linear-gradient(135deg,#7c3aed,#5b21b6)", border:"none", borderRadius:12, color:"#fff", fontWeight:700, cursor:"pointer" }}>← 돌아가기</button>
    </div>
  );

  return (
    <div style={{ height:"100vh", background:C.bg, display:"flex", flexDirection:"column", color:C.text, overflow:"hidden" }}>
      {/* 헤더 */}
      <div style={{ background:C.bgCard, borderBottom:`1px solid ${C.border}`, padding:"0 24px", height:58, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0, boxShadow:"0 1px 8px rgba(124,58,237,0.07)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <button onClick={onExit} style={{ background:"transparent", border:`1px solid ${C.border}`, color:C.textMuted, padding:"6px 12px", borderRadius:8, cursor:"pointer", fontSize:13 }}>← 나가기</button>
          <span style={{ fontSize:14, fontWeight:600, color:C.text }}>{config.job} <span style={{ color:C.textDim, fontWeight:400 }}>· {config.interviewType} · {config.difficulty}</span></span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <div style={{ background:`${C.accent}15`, border:`1px solid ${C.accent}40`, borderRadius:20, padding:"5px 14px", fontSize:13, fontWeight:700, color:C.accent }}>⏱ {fmtTimerDisplay(timer)}</div>
          <span style={{ fontSize:13, color:C.textMuted }}>Q{Math.min(currentQ+1,questions.length)}/{questions.length}</span>
          <div style={{ width:100, height:4, background:`${C.accent}20`, borderRadius:2 }}>
            <div style={{ width:`${progress}%`, height:"100%", background:`linear-gradient(90deg,${C.accent},#a78bfa)`, borderRadius:2, transition:"width 0.4s" }}/>
          </div>
        </div>
      </div>

      <div style={{ display:"flex", flex:1, overflow:"hidden" }}>
        {/* 왼쪽 패널 */}
        <div style={{ width:240, background:C.bgCard, borderRight:`1px solid ${C.border}`, display:"flex", flexDirection:"column", padding:16, gap:12, flexShrink:0 }}>
          <div style={{ fontSize:11, fontWeight:700, color:C.textDim, letterSpacing:1, textTransform:"uppercase" }}>카메라</div>
          <div style={{ position:"relative", borderRadius:12, overflow:"hidden", aspectRatio:"4/3", background:`${C.accent}08`, border:`1px solid ${camOn?C.accent:C.border}`, flexShrink:0 }}>
            <video ref={videoRef} autoPlay muted playsInline style={{ width:"100%", height:"100%", objectFit:"cover", transform:"scaleX(-1)", display:camOn?"block":"none" }}/>
            {!camOn && (
              <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:6, color:C.textDim }}>
                <span style={{ fontSize:28 }}>📷</span>
                <span style={{ fontSize:11 }}>{camError?"접근 실패":"카메라 꺼짐"}</span>
              </div>
            )}
            {camOn && <div style={{ position:"absolute", top:8, right:8, width:8, height:8, background:C.green, borderRadius:"50%", boxShadow:`0 0 6px ${C.green}` }}/>}
          </div>
          <button onClick={toggleCam} style={{ padding:"9px", borderRadius:10, cursor:"pointer", fontSize:12, fontWeight:600, background:camOn?`${C.red}10`:`${C.accent}10`, border:`1px solid ${camOn?C.red+"50":C.accent+"50"}`, color:camOn?C.red:C.accent }}>
            {camOn ? "📷 끄기" : "📷 켜기"}
          </button>

          <div>
            <div style={{ fontSize:11, fontWeight:700, color:C.textDim, letterSpacing:1, textTransform:"uppercase", marginBottom:10 }}>점수 현황</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {questions.map((_,i) => {
                const r = results[i];
                const c = !r ? C.border : scoreColor(r.score, C);
                return (
                  <div key={i} style={{ width:30, height:30, borderRadius:8, background:r?`${c}15`:`${C.accent}05`, border:`1px solid ${c}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:r?c:C.textDim }}>
                    {r ? r.score : i+1}
                  </div>
                );
              })}
            </div>
            {results.length > 0 && (
              <div style={{ marginTop:10, fontSize:13, color:C.textMuted }}>
                평균 <span style={{ fontWeight:700, color:scoreColor(results.reduce((a,r)=>a+r.score,0)/results.length,C) }}>
                  {(results.reduce((a,r)=>a+r.score,0)/results.length).toFixed(1)}
                </span>
              </div>
            )}
          </div>

          <div style={{ marginTop:"auto", background:`${C.accent}06`, borderRadius:10, padding:12, border:`1px solid ${C.border}` }}>
            <div style={{ fontSize:11, color:C.textMuted, lineHeight:1.6 }}>💡 <strong style={{ color:C.text }}>팁</strong><br/>카메라로 눈맞춤과 자세를 확인하며 연습하세요</div>
          </div>
        </div>

        {/* 채팅 영역 */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
          <div style={{ flex:1, overflowY:"auto", padding:"24px 28px", display:"flex", flexDirection:"column", gap:16, background:C.bg }}>
            {messages.map((m,i) => (
              <div key={i} style={{ display:"flex", justifyContent:m.role==="user"?"flex-end":"flex-start", gap:10 }}>
                {m.role==="ai" && (
                  <div style={{ width:34, height:34, borderRadius:"50%", background:"linear-gradient(135deg,#7c3aed,#5b21b6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, flexShrink:0, marginTop:2 }}>
                    {m.type==="question"?"❓":m.type==="feedback"?"💬":"🎉"}
                  </div>
                )}
                <div style={{ maxWidth:"72%", display:"flex", flexDirection:"column", gap:6, alignItems:m.role==="user"?"flex-end":"flex-start" }}>
                  {m.type==="feedback" && m.score!=null && <ScorePill score={m.score} C={C}/>}
                  <div style={{ padding:"13px 17px", fontSize:14, lineHeight:1.7, whiteSpace:"pre-wrap",
                    borderRadius:m.role==="user"?"18px 18px 4px 18px":"18px 18px 18px 4px",
                    background:m.role==="user"?"linear-gradient(135deg,#7c3aed,#5b21b6)":m.type==="feedback"?"#eef2ff":m.type==="done"?"#f0fdf4":C.bgCard,
                    border:m.role==="user"?"none":m.type==="feedback"?"1px solid rgba(99,102,241,0.3)":m.type==="done"?"1px solid rgba(16,185,129,0.3)":`1px solid ${C.border}`,
                    color:m.role==="user"?"#ffffff":C.text,
                    boxShadow:m.role==="user"?"0 4px 20px rgba(124,58,237,0.35)":"none" }}>
                    {m.type==="question" && <div style={{ fontSize:11, color:C.accent, fontWeight:700, marginBottom:6, letterSpacing:.5, textTransform:"uppercase" }}>Q{(m.qIdx??0)+1} 면접 질문</div>}
                    {m.type==="feedback" && <div style={{ fontSize:11, color:"#4f46e5", fontWeight:700, marginBottom:6, letterSpacing:.5, textTransform:"uppercase" }}>AI 피드백</div>}
                    {m.content}
                  </div>
                </div>
                {m.role==="user" && <Avatar name={user.name} size={34}/>}
              </div>
            ))}
            {loading && (
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <div style={{ width:34, height:34, borderRadius:"50%", background:"linear-gradient(135deg,#7c3aed,#5b21b6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15 }}>💬</div>
                <div style={{ background:C.bgCard, border:`1px solid ${C.border}`, borderRadius:"18px 18px 18px 4px", padding:"12px 18px" }}><Dots C={C}/></div>
              </div>
            )}
            <div ref={chatEndRef}/>
          </div>

          {/* 입력 영역 */}
          <div style={{ padding:"16px 24px", background:C.bgCard, borderTop:`1px solid ${C.border}`, flexShrink:0 }}>
            {listening && (
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10, color:C.red, fontSize:13 }}>
                <div style={{ width:7, height:7, borderRadius:"50%", background:C.red, animation:"pulse 1s infinite" }}/>
                음성 인식 중...
              </div>
            )}
            <div style={{ display:"flex", gap:10, alignItems:"flex-end" }}>
              <button onClick={toggleVoice} style={{ width:44, height:44, borderRadius:12, background:listening?`${C.red}15`:`${C.accent}10`, border:`1px solid ${listening?C.red+"60":C.accent+"50"}`, color:listening?C.red:C.accent, cursor:"pointer", fontSize:19, flexShrink:0 }}>
                {listening ? "⏹" : "🎙"}
              </button>
              <textarea value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); sendAnswer(); } }}
                placeholder="답변을 입력하거나 🎙 음성으로 답변하세요... (Enter 전송)"
                rows={2}
                style={{ flex:1, padding:"12px 16px", background:C.bgCard, border:`1.5px solid ${C.border}`, borderRadius:12, color:C.text, fontSize:14, resize:"none", outline:"none", lineHeight:1.55 }}/>
              <button onClick={sendAnswer} disabled={loading||!input.trim()}
                style={{ width:44, height:44, borderRadius:12, background:"linear-gradient(135deg,#7c3aed,#5b21b6)", border:"none", color:"#fff", cursor:loading||!input.trim()?"not-allowed":"pointer", fontSize:19, opacity:loading||!input.trim()?0.4:1, flexShrink:0, boxShadow:"0 4px 16px rgba(124,58,237,0.3)" }}>
                ➤
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}