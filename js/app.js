function App() {
  const [screen, setScreen] = useState(SCREENS.AUTH);
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [config, setConfig] = useState(null);
  const [results, setResults] = useState([]);
  const [totalTime, setTotalTime] = useState(0);

  const loadHistory = email => {
    if (email && email !== "guest") setHistory(stGet(`history:${email}`) || []);
  };

  const onAuth = u => { setUser(u); loadHistory(u.email); setScreen(SCREENS.HOME); };
  const onLogout = () => { setUser(null); setHistory([]); setScreen(SCREENS.AUTH); };
  const onStart = async cfg => { setConfig(cfg); setResults([]); setScreen(SCREENS.INTERVIEW); };

  const onFinish = (res, time) => {
    setResults(res);
    setTotalTime(time);
    if (user?.email && user.email !== "guest") {
      const avg = Math.round(res.reduce((a,r)=>a+r.score,0)/res.length*10)/10;
      const prev = stGet(`history:${user.email}`) || [];
      stSet(`history:${user.email}`, [
        ...prev,
        { job:config.job, type:config.interviewType, difficulty:config.difficulty, date:Date.now(), avg, scores:res.map(r=>r.score), results:res }
      ]);
      loadHistory(user.email);
    }
    setScreen(SCREENS.REPORT);
  };

  if (screen===SCREENS.AUTH)      return React.createElement(AuthScreen, { onAuth });
  if (screen===SCREENS.HOME)      return React.createElement(HomeScreen, { user, history, onStart, onHistory:()=>setScreen(SCREENS.HISTORY), onProfile:()=>setScreen(SCREENS.PROFILE), onLogout });
  if (screen===SCREENS.INTERVIEW) return React.createElement(InterviewScreen, { user, config, onFinish, onExit:()=>setScreen(SCREENS.HOME) });
  if (screen===SCREENS.REPORT)    return React.createElement(ReportScreen, { user, config, results, totalTime, onHome:()=>setScreen(SCREENS.HOME), onRetry:()=>onStart(config), onHistory:()=>setScreen(SCREENS.HISTORY) });
  if (screen===SCREENS.HISTORY)   return React.createElement(HistoryScreen, { user, onBack:()=>setScreen(SCREENS.HOME) });
  if (screen===SCREENS.PROFILE)   return React.createElement(ProfileScreen, { user, history, onBack:()=>setScreen(SCREENS.HOME) });
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App));