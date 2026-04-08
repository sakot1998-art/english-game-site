import React, { useEffect, useMemo, useState } from "react";

export default function App() {
  const vocabulary = [
    { word: "apple", emoji: "🍎", tip: "A red or green fruit" },
    { word: "banana", emoji: "🍌", tip: "A long yellow fruit" },
    { word: "cat", emoji: "🐱", tip: "A small домашнее animal" },
    { word: "dog", emoji: "🐶", tip: "A friendly pet" },
    { word: "book", emoji: "📘", tip: "We read it" },
    { word: "pen", emoji: "🖊️", tip: "We write with it" },
    { word: "teacher", emoji: "👩‍🏫", tip: "Works at school" },
    { word: "student", emoji: "🧑‍🎓", tip: "Learns at school" },
  ];

  const quiz = [
    { q: "What is 'мысық'?", a: "cat", options: ["dog", "cat", "bird"] },
    { q: "🍎 = ?", a: "apple", options: ["banana", "apple", "milk"] },
    { q: "Who is 👩‍🏫?", a: "teacher", options: ["student", "teacher", "dog"] },
    { q: "Which one is a school object?", a: "book", options: ["book", "banana", "cat"] },
  ];

  const matchGame = [
    { word: "apple", emoji: "🍎" },
    { word: "dog", emoji: "🐶" },
    { word: "book", emoji: "📘" },
    { word: "pen", emoji: "🖊️" },
  ];

  const sites = [
    { title: "Duolingo", url: "https://duolingo.com" },
    { title: "Kahoot", url: "https://kahoot.com" },
    { title: "Wordwall", url: "https://wordwall.net" },
    { title: "BBC Learning English", url: "https://www.bbc.co.uk/learningenglish" },
    { title: "British Council Kids", url: "https://learnenglishkids.britishcouncil.org/" },
    { title: "Starfall", url: "https://www.starfall.com/" },
  ];

  const matchChoices = useMemo(() => ["🍎", "🐶", "📘", "🖊️", "🍌", "🐱"], []);

  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);
  const [page, setPage] = useState("home");

  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [quizDone, setQuizDone] = useState(false);

  const [matchIndex, setMatchIndex] = useState(0);
  const [matchScore, setMatchScore] = useState(0);
  const [matchFeedback, setMatchFeedback] = useState("");
  const [matchDone, setMatchDone] = useState(false);

  const [timer, setTimer] = useState(60);
  const [timerActive, setTimerActive] = useState(false);
  const [bestTimeScore, setBestTimeScore] = useState(0);

  const [history, setHistory] = useState([]);
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("english_game_results");
    if (saved) {
      setHistory(JSON.parse(saved));
    }

    const savedBest = localStorage.getItem("english_game_best_timer");
    if (savedBest) {
      setBestTimeScore(Number(savedBest));
    }

    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    if (!timerActive || timer <= 0) return;

    const id = setTimeout(() => setTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(id);
  }, [timer, timerActive]);

  useEffect(() => {
    if (timer === 0 && timerActive) {
      setTimerActive(false);
      if (score > bestTimeScore) {
        setBestTimeScore(score);
        localStorage.setItem("english_game_best_timer", String(score));
      }
      setPage("result");
    }
  }, [timer, timerActive, score, bestTimeScore]);

  const speakWord = (text) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const startApp = () => {
    setStarted(true);
    setPage("vocab");
  };

  const answer = (opt) => {
    if (selected || quizDone) return;
    setSelected(opt);
    if (opt === quiz[qIndex].a) setScore((prev) => prev + 1);
  };

  const next = () => {
    if (qIndex < quiz.length - 1) {
      setQIndex((prev) => prev + 1);
      setSelected(null);
    } else {
      setQuizDone(true);
      setPage("result");
    }
  };

  const match = (emoji) => {
    if (matchDone) return;

    if (emoji === matchGame[matchIndex].emoji) {
      setMatchScore((prev) => prev + 1);
      setMatchFeedback("✅ Correct!");
    } else {
      setMatchFeedback(`❌ Correct answer: ${matchGame[matchIndex].emoji}`);
    }

    setTimeout(() => {
      if (matchIndex < matchGame.length - 1) {
        setMatchIndex((prev) => prev + 1);
        setMatchFeedback("");
      } else {
        setMatchDone(true);
        setMatchFeedback("🎉 Matching game finished!");
      }
    }, 700);
  };

  const startTimerGame = () => {
    setTimer(60);
    setScore(0);
    setQIndex(0);
    setSelected(null);
    setQuizDone(false);
    setTimerActive(true);
    setPage("quiz");
  };

  const saveResult = () => {
    const item = {
      student: name || "Unknown",
      quizScore: score,
      quizTotal: quiz.length,
      matchScore,
      matchTotal: matchGame.length,
      savedAt: new Date().toLocaleString(),
    };

    const updated = [item, ...history].slice(0, 10);
    setHistory(updated);
    localStorage.setItem("english_game_results", JSON.stringify(updated));
  };

  const resetAll = () => {
    setPage("vocab");
    setQIndex(0);
    setScore(0);
    setSelected(null);
    setQuizDone(false);
    setMatchIndex(0);
    setMatchScore(0);
    setMatchFeedback("");
    setMatchDone(false);
    setTimer(60);
    setTimerActive(false);
  };

  const installApp = async () => {
    if (!installPrompt) {
      alert("Телефонда немесе Chrome браузерінде сайтты ашып, 'Add to Home Screen' таңдауға болады.");
      return;
    }
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const card = {
    background: "rgba(255,255,255,0.95)",
    backdropFilter: "blur(8px)",
    padding: 24,
    borderRadius: 28,
    boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
    marginBottom: 20,
    border: "1px solid rgba(255,255,255,0.7)",
  };

  const btn = {
    padding: "14px 20px",
    borderRadius: 16,
    border: "none",
    background: "linear-gradient(135deg,#4f46e5,#9333ea)",
    color: "white",
    fontSize: 17,
    fontWeight: 700,
    cursor: "pointer",
    margin: 6,
  };

  const softBtn = {
    ...btn,
    background: "linear-gradient(135deg,#0ea5e9,#22c55e)",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        fontFamily: "Arial, sans-serif",
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.82), rgba(255,255,255,0.90)), url('https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=1500&q=80'), url('https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1500&q=80')",
        backgroundSize: "cover, 40%, 35%",
        backgroundRepeat: "no-repeat, no-repeat, no-repeat",
        backgroundPosition: "center, top left, bottom right",
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: 24 }}>
        <div
          style={{
            ...card,
            textAlign: "center",
            background:
              "linear-gradient(135deg, rgba(79,70,229,0.92), rgba(147,51,234,0.88)), url('https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1500&q=80')",
            backgroundSize: "cover",
            color: "white",
          }}
        >
          <h1 style={{ fontSize: 54, marginBottom: 8 }}>🎮 Play & Learn English</h1>
          <p style={{ fontSize: 24, marginTop: 0 }}>Learn English with games, sound, timer, and practice</p>
          <p style={{ fontSize: 18, maxWidth: 760, margin: "14px auto 0", lineHeight: 1.7 }}>
            Бұл сайт ағылшын тілін ойын технологиясы арқылы үйретуге арналған. Мұнда сөздерді тыңдау,
            quiz орындау, matching ойынын ойнау, уақытпен жұмыс істеу және нәтижені сақтау мүмкіндігі бар.
          </p>
        </div>

        {!started ? (
          <div style={{ ...card, textAlign: "center" }}>
            <h2 style={{ fontSize: 34 }}>👋 Welcome</h2>
            <p style={{ fontSize: 20 }}>Оқушы атын енгізіп, сабақты баста.</p>
            <input
              placeholder="Enter student name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ padding: 14, borderRadius: 14, fontSize: 20, width: 280, maxWidth: "90%" }}
            />
            <div style={{ marginTop: 20 }}>
              <button style={btn} onClick={startApp}>Start Learning</button>
              <button style={softBtn} onClick={installApp}>📱 Install App</button>
            </div>
          </div>
        ) : (
          <>
            <div style={{ ...card, textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Student: {name || "Unknown"}</div>
              <button style={btn} onClick={() => setPage("vocab")}>📚 Vocabulary</button>
              <button style={btn} onClick={() => setPage("quiz")}>🧠 Quiz</button>
              <button style={btn} onClick={() => setPage("match")}>🎯 Match Game</button>
              <button style={btn} onClick={() => setPage("sites")}>🌐 Sites</button>
              <button style={softBtn} onClick={() => setPage("progress")}>📊 Results</button>
              <button style={softBtn} onClick={startTimerGame}>⏱ Start 60s Timer Game</button>
              <button style={softBtn} onClick={installApp}>📱 Install App</button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
              <div style={card}>
                <h3 style={{ fontSize: 28, marginTop: 0 }}>📈 Progress</h3>
                <p style={{ fontSize: 22 }}>Quiz: <strong>{score}</strong> / {quiz.length}</p>
                <p style={{ fontSize: 22 }}>Match: <strong>{matchScore}</strong> / {matchGame.length}</p>
                <p style={{ fontSize: 22 }}>Timer: <strong>{timer}</strong> sec</p>
              </div>
              <div style={card}>
                <h3 style={{ fontSize: 28, marginTop: 0 }}>🏆 Best Timer Score</h3>
                <p style={{ fontSize: 22 }}>{bestTimeScore}</p>
                <p style={{ fontSize: 18, lineHeight: 1.6 }}>60 секунд ішінде неше дұрыс жауап беретініңді өлшейді.</p>
              </div>
            </div>

            {page === "vocab" && (
              <div style={card}>
                <h2 style={{ fontSize: 36, marginTop: 0 }}>📚 Vocabulary + Sound</h2>
                <p style={{ fontSize: 20, lineHeight: 1.7 }}>Сөзді бассаң, дыбыстап оқиды.</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
                  {vocabulary.map((v) => (
                    <button
                      key={v.word}
                      onClick={() => speakWord(v.word)}
                      style={{
                        background: "linear-gradient(135deg,#ffffff,#eef2ff)",
                        border: "1px solid #dbeafe",
                        borderRadius: 22,
                        padding: 20,
                        textAlign: "left",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontSize: 42 }}>{v.emoji}</div>
                      <div style={{ fontSize: 28, fontWeight: 700, marginTop: 10 }}>{v.word}</div>
                      <div style={{ fontSize: 17, color: "#475569", marginTop: 8 }}>{v.tip}</div>
                      <div style={{ fontSize: 16, color: "#4f46e5", marginTop: 10 }}>🔊 Tap to hear</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {page === "quiz" && (
              <div style={card}>
                <h2 style={{ fontSize: 36, marginTop: 0 }}>🧠 Quiz Game</h2>
                <p style={{ fontSize: 20 }}>Question {qIndex + 1} / {quiz.length}</p>
                <p style={{ fontSize: 28, fontWeight: 700 }}>{quiz[qIndex].q}</p>
                <div>
                  {quiz[qIndex].options.map((o) => {
                    const isCorrect = o === quiz[qIndex].a;
                    const isSelected = selected === o;
                    let background = "#eef2ff";
                    if (selected) {
                      if (isCorrect) background = "#dcfce7";
                      else if (isSelected) background = "#fee2e2";
                    }
                    return (
                      <button
                        key={o}
                        style={{ ...btn, background, color: "#0f172a" }}
                        onClick={() => answer(o)}
                      >
                        {o}
                      </button>
                    );
                  })}
                </div>
                <div style={{ marginTop: 14 }}>
                  <button style={btn} onClick={next}>Next</button>
                </div>
              </div>
            )}

            {page === "match" && (
              <div style={card}>
                <h2 style={{ fontSize: 36, marginTop: 0 }}>🎯 Matching Game</h2>
                <p style={{ fontSize: 26 }}>Match this word: <strong>{matchDone ? "Finished" : matchGame[matchIndex].word}</strong></p>
                <div>
                  {matchChoices.map((emoji) => (
                    <button key={emoji} style={{ ...btn, fontSize: 28 }} onClick={() => match(emoji)}>{emoji}</button>
                  ))}
                </div>
                <p style={{ fontSize: 22, marginTop: 16 }}>{matchFeedback}</p>
                <p style={{ fontSize: 22 }}>Score: {matchScore} / {matchGame.length}</p>
              </div>
            )}

            {page === "sites" && (
              <div style={card}>
                <h2 style={{ fontSize: 36, marginTop: 0 }}>🌐 Useful English Sites</h2>
                <p style={{ fontSize: 20, lineHeight: 1.7 }}>Қосымша тапсырмалар мен ағылшын ойындарына арналған пайдалы сайттар.</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
                  {sites.map((s) => (
                    <a
                      key={s.title}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        textDecoration: "none",
                        color: "#0f172a",
                        background: "linear-gradient(135deg,#ffffff,#f0f9ff)",
                        borderRadius: 20,
                        padding: 20,
                        border: "1px solid #dbeafe",
                        fontSize: 24,
                        fontWeight: 700,
                      }}
                    >
                      {s.title}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {(page === "result" || page === "progress") && (
              <div style={card}>
                <h2 style={{ fontSize: 36, marginTop: 0 }}>📊 Student Results</h2>
                <p style={{ fontSize: 24 }}>Student: <strong>{name || "Unknown"}</strong></p>
                <p style={{ fontSize: 24 }}>Quiz result: <strong>{score}</strong> / {quiz.length}</p>
                <p style={{ fontSize: 24 }}>Match result: <strong>{matchScore}</strong> / {matchGame.length}</p>
                <div style={{ marginTop: 14 }}>
                  <button style={btn} onClick={saveResult}>💾 Save Result</button>
                  <button style={softBtn} onClick={resetAll}>🔄 Restart</button>
                </div>

                <h3 style={{ fontSize: 30, marginTop: 28 }}>Saved Results</h3>
                {history.length === 0 ? (
                  <p style={{ fontSize: 20 }}>No saved results yet.</p>
                ) : (
                  history.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: "#f8fafc",
                        borderRadius: 18,
                        padding: 16,
                        marginBottom: 12,
                        border: "1px solid #e2e8f0",
                        fontSize: 18,
                      }}
                    >
                      <strong>{item.student}</strong> — Quiz {item.quizScore}/{item.quizTotal}, Match {item.matchScore}/{item.matchTotal}
                      <div style={{ color: "#64748b", marginTop: 6 }}>{item.savedAt}</div>
                    </div>
                  ))
                )}
              </div>
            )}

            <div style={card}>
              <h2 style={{ fontSize: 34, marginTop: 0 }}>📘 About This Project</h2>
              <p style={{ fontSize: 20, lineHeight: 1.8 }}>
                Бұл веб-сайт оқушылардың ағылшын тілін ойын арқылы меңгеруін жақсарту үшін жасалған.
                Жоба ішінде сөздерді тыңдау, quiz, matching game, timer game және нәтиже сақтау жүйесі бар.
                Мұғалімдер оны сабақта, ал оқушылар үйде де қолдана алады.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
