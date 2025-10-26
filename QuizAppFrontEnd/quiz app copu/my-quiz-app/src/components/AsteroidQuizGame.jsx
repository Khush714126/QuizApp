import React, { useEffect, useRef, useState, useCallback } from "react";

export default function AsteroidQuizGameFixed() {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const dprRef = useRef(window.devicePixelRatio || 1);

  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0); // round score only
  const [xp, setXp] = useState(0); // total xp accumulated
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [gameCompleted, setGameCompleted] = useState(false);

  const getInitialDifficulty = () => {
    const queryParams = new URLSearchParams(window.location.search);
    const urlDifficulty = queryParams.get("difficulty");
    return urlDifficulty && ["easy", "medium", "hard"].includes(urlDifficulty.toLowerCase())
      ? urlDifficulty.toLowerCase()
      : "easy";
  };

  const getInitialRound = (diff) => {
    switch (diff) {
      case "medium": return 2;
      case "hard": return 3;
      default: return 1;
    }
  };

  const initialDifficulty = getInitialDifficulty();
  const [difficulty, setDifficulty] = useState(initialDifficulty);
  const [round, setRound] = useState(getInitialRound(initialDifficulty));

  const [displaySize, setDisplaySize] = useState({ width: 900, height: 640 });

  const shipRef = useRef({ x: 450, y: 320, radius: 12, vx: 0, vy: 0, speed: 260 });
  const asteroidsRef = useRef([]);

  const fetchedDifficulties = useRef({});
  const isLoadingRef = useRef(false);
  const xpSentRef = useRef(false); // Track if XP has been sent

  // XP multiplier map
  const xpMultiplier = {
    easy: 1,
    medium: 2,
    hard: 4,
  };

  // Function to send XP to backend - only called once at game end
  const sendXpToBackend = async (totalXpEarned) => {
    if (xpSentRef.current) return; // Prevent duplicate sends
    
    try {
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      if (!userInfo?.token) {
        console.warn("No user token found, XP not sent to backend");
        return;
      }

      xpSentRef.current = true;

      const response = await fetch("http://localhost:4000/api/quiz/xp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userInfo.token}`,
        },
        body: JSON.stringify({ 
          xp: totalXpEarned, 
          difficulty: "mixed",
          completed: true 
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to send XP: ${response.statusText}`);
      }

      console.log(`Successfully sent ${totalXpEarned} XP to backend`);
    } catch (err) {
      console.error("Failed to send XP to backend", err);
      xpSentRef.current = false; // Reset on error so we can retry
    }
  };

  useEffect(() => {
    const compute = () => {
      const padding = 48;
      const maxWidth = Math.min(window.innerWidth - padding, 1200);
      const maxHeight = Math.min(window.innerHeight - 160, Math.round(maxWidth * 0.72));
      const width = Math.max(520, Math.round(Math.min(maxWidth, maxHeight * 1.4)));
      const height = Math.max(420, Math.round(Math.min(maxHeight, width * 0.7)));
      setDisplaySize({ width, height });
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);

  const resizeCanvasForDisplay = (canvas) => {
    const dpr = window.devicePixelRatio || 1;
    dprRef.current = dpr;
    const cssW = displaySize.width;
    const cssH = displaySize.height;
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";

    const desiredW = Math.round(cssW * dpr);
    const desiredH = Math.round(cssH * dpr);
    if (canvas.width !== desiredW || canvas.height !== desiredH) {
      canvas.width = desiredW;
      canvas.height = desiredH;
    }

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const fetchQuestions = useCallback(async (diff) => {
    if (fetchedDifficulties.current[diff] || isLoadingRef.current) {
      return;
    }

    isLoadingRef.current = true;

    try {
      setLoading(true);
      setError(null);

      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      if (!userInfo?.token) {
        throw new Error("Please login first!");
      }

      const queryParams = new URLSearchParams(window.location.search);
      const subject = queryParams.get("subject") || "Science";
      const count = queryParams.get("count") || 5;

      const res = await fetch(
        `http://localhost:4000/api/quiz/generate?subject=${subject}&difficulty=${diff}&count=${count}`,
        {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || `HTTP ${res.status}: ${res.statusText}`);
      }

      const contentType = res.headers.get("content-type");
      let data;

      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
        if (!Array.isArray(data) || data.length === 0) {
          throw new Error("No questions received from the server");
        }
      } else {
        const errorText = await res.text();
        throw new Error(errorText);
      }

      fetchedDifficulties.current[diff] = true;
      setQuestions(data);
      setCurrentQuestionIndex(0);
      setLoading(false);
      isLoadingRef.current = false;
    } catch (err) {
      console.error("Quiz fetch error:", err);
      setError(err.message);
      setLoading(false);
      isLoadingRef.current = false;

      if (err.message.includes("User profile not found")) {
        setError("User profile not found. Please create your profile first.");
      } else if (err.message.includes("Standard for profile not found")) {
        setError("Standard for profile not found. Please update your profile with your class/standard.");
      } else if (err.message.includes("Please login first")) {
        setError("Authentication required. Please login to continue.");
      } else if (err.message.includes("Failed to fetch")) {
        setError("Unable to connect to server. Please check your connection and try again.");
      } else {
        setError(err.message || "Failed to fetch questions. Please try again later.");
      }
    }
  }, []);

  useEffect(() => {
    if (!fetchedDifficulties.current[difficulty] && !isLoadingRef.current) {
      fetchQuestions(difficulty);
    }
  }, [difficulty, fetchQuestions]);

  useEffect(() => {
    const spawn = () => {
      const q = questions[currentQuestionIndex];
      if (!q) {
        asteroidsRef.current = [];
        return;
      }
      const W = displaySize.width;
      const H = displaySize.height;

      const panelY = 12;
      const panelH = Math.max(84, Math.round(H * 0.14));
      const panelBottom = panelY + panelH;
      const marginFromPanel = 12;

      const centerX = W / 2;
      const centerY = H / 2;
      const baseDistance = Math.min(W, H) * 0.32;
      const opts = q.options || q.choices || [];

      const reservedWedge = Math.PI * 0.42;
      const allowedArc = Math.PI * 2 - reservedWedge;
      const startAngle = -Math.PI / 2 + reservedWedge / 2;

      const newAst = opts.map((opt, i) => {
        const angle = startAngle + (i / Math.max(1, opts.length)) * allowedArc;
        const baseRadius = Math.round(Math.min(W, H) * 0.06);
        const lengthFactor = 1 + Math.min(1.6, Math.max(0, (opt + "").length / 28));
        const radius = Math.min(Math.round(baseRadius * lengthFactor), Math.round(Math.min(W, H) * 0.14));
        const x = centerX + Math.cos(angle) * baseDistance;
        const y = centerY + Math.sin(angle) * baseDistance;
        return { x, y, radius, option: opt };
      });

      for (const a of newAst) {
        if (a.y - a.radius < panelBottom + marginFromPanel) {
          a.y = panelBottom + marginFromPanel + a.radius;
        }
      }
      asteroidsRef.current = newAst;

      shipRef.current.x = centerX;
      shipRef.current.y = centerY;
      shipRef.current.vx = 0;
      shipRef.current.vy = 0;
    };
    spawn();
  }, [currentQuestionIndex, questions, displaySize.width, displaySize.height]);

  useEffect(() => {
    const keys = { w: false, a: false, s: false, d: false };
    const apply = () => {
      let dx = 0, dy = 0;
      if (keys.w) dy -= 1;
      if (keys.s) dy += 1;
      if (keys.a) dx -= 1;
      if (keys.d) dx += 1;
      if (dx || dy) {
        const len = Math.sqrt(dx * dx + dy * dy);
        dx /= len; dy /= len;
        shipRef.current.vx = dx * shipRef.current.speed;
        shipRef.current.vy = dy * shipRef.current.speed;
      } else {
        shipRef.current.vx = 0;
        shipRef.current.vy = 0;
      }
    };
    const down = (e) => { const k = e.key.toLowerCase(); if (k in keys) { keys[k] = true; apply(); e.preventDefault(); } };
    const up = (e) => { const k = e.key.toLowerCase(); if (k in keys) { keys[k] = false; apply(); e.preventDefault(); } };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  // === MAIN GAME LOOP ===
  useEffect(() => {
    if (error || !questions.length || gameCompleted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let last = performance.now();

    const loop = (now) => {
      resizeCanvasForDisplay(canvas);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = displaySize.width;
      const H = displaySize.height;

      const ship = shipRef.current;
      ship.x += ship.vx * dt;
      ship.y += ship.vy * dt;

      // wrap ship
      if (ship.x > W + ship.radius) ship.x = -ship.radius;
      if (ship.x < -ship.radius) ship.x = W + ship.radius;
      if (ship.y > H + ship.radius) ship.y = -ship.radius;
      if (ship.y < -ship.radius) ship.y = H + ship.radius;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#0c0c0c";
      ctx.fillRect(0, 0, W, H);

      // draw question panel
      const panelX = Math.round(W * 0.06);
      const panelW = Math.round(W * 0.88);
      const panelY = 12;
      const panelH = Math.max(84, Math.round(H * 0.14));
      ctx.strokeStyle = "rgba(220,220,220,0.9)";
      ctx.lineWidth = 1;
      ctx.strokeRect(panelX, panelY, panelW, panelH);

      ctx.fillStyle = "#fff";
      ctx.font = Math.max(14, Math.round(panelH * 0.22)) + "px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const questionText = questions[currentQuestionIndex]?.question || "";
      wrapText(ctx, questionText, panelX + panelW / 2, panelY + 8, panelW - 28, Math.round(panelH * 0.22));

      ctx.font = "14px monospace";
      ctx.fillStyle = "#ffd93d";
      ctx.textAlign = "left";
      ctx.fillText(`Score: ${score}`, 12, 8);
      ctx.fillText(`XP: ${xp}`, 12, 28);
      ctx.fillText(`Round: ${round} (${difficulty})`, 12, 48);

      // draw asteroids
      const asteroids = asteroidsRef.current;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const ast of asteroids) {
        ctx.beginPath();
        ctx.arc(ast.x, ast.y, ast.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#666";
        ctx.fill();

        const maxTextWidth = ast.radius * 1.7;
        const desiredFont = Math.max(10, Math.round(ast.radius * 0.36));
        ctx.fillStyle = "#fff";
        ctx.font = `${desiredFont}px Arial`;

        const lines = splitTextIntoLines(ctx, String(ast.option), maxTextWidth).slice(0, 3);
        if (String(ast.option).length > 0 && lines.join(" ").length < String(ast.option).length) {
          const lastIdx = lines.length - 1;
          lines[lastIdx] = ellipsizeToFit(ctx, lines[lastIdx], maxTextWidth);
        }
        const lineHeight = Math.max(12, Math.round(desiredFont * 1.05));
        const totalH = lines.length * lineHeight;
        const startY = ast.y - totalH / 2 + lineHeight / 2;
        for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], ast.x, startY + i * lineHeight);
      }

      // draw ship
      ctx.save();
      ctx.translate(ship.x, ship.y);
      let angle = (ship.vx || ship.vy) ? Math.atan2(ship.vy, ship.vx) : -Math.PI / 2;
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-10, -8);
      ctx.lineTo(-10, 8);
      ctx.closePath();
      ctx.fillStyle = "red";
      ctx.fill();
      ctx.restore();

      // check collisions
      const currQ = questions[currentQuestionIndex];
      if (currQ) {
        for (const a of asteroids) {
          const dx = ship.x - a.x;
          const dy = ship.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < ship.radius + a.radius - 2) {
            const wasCorrect = a.option === currQ.answer;
            let updatedScore = score;
            let updatedXp = xp;
            
            if (wasCorrect) {
              updatedScore = score + 1;
              const xpEarned = 5 * xpMultiplier[difficulty];
              updatedXp = xp + xpEarned;
              
              setScore(updatedScore);
              setXp(updatedXp);
            }

            if (currentQuestionIndex < questions.length - 1) {
              setCurrentQuestionIndex((i) => i + 1);
            } else {
              // End of current round
              if (difficulty === "easy") {
                alert(`🎉 Round 1 Complete! Score: ${updatedScore}/${questions.length}\nMoving to MEDIUM difficulty 🔥`);
                setDifficulty("medium"); 
                setRound(2); 
                setScore(0);
              } else if (difficulty === "medium") {
                alert(`⚡ Round 2 Complete! Score: ${updatedScore}/${questions.length}\nMoving to HARD difficulty 💀`);
                setDifficulty("hard"); 
                setRound(3); 
                setScore(0);
              } else {
                // Game completed - send XP to backend
                const finalXp = updatedXp;
                alert(`🏆 All Rounds Complete!\nFinal Score: ${updatedScore}/${questions.length}\nTotal XP Earned: ${finalXp}\n\nXP has been added to your profile!`);
                setGameCompleted(true);
                sendXpToBackend(finalXp);
              }
            }

            // reset ship
            shipRef.current.x = W / 2;
            shipRef.current.y = H / 2;
            shipRef.current.vx = 0;
            shipRef.current.vy = 0;
            break;
          }
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); rafRef.current = null; };
  }, [displaySize, questions, currentQuestionIndex, score, xp, difficulty, error, gameCompleted, round]);

  // text helpers
  const wrapText = (ctx, text, x, y, maxWidth, lineHeight = 20) => {
    if (!text) return;
    ctx.textAlign = "center";
    const words = text.split(" ");
    let line = "";
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + " ";
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, y);
        line = words[i] + " ";
        y += lineHeight;
      } else line = testLine;
    }
    ctx.fillText(line.trim(), x, y);
  };

  const splitTextIntoLines = (ctx, text, maxWidth) => {
    if (!text) return [""];
    const words = text.split(" ");
    const lines = [];
    let line = "";
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line); line = words[i];
      } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  };

  const ellipsizeToFit = (ctx, text, maxWidth) => {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let low = 0, high = text.length;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      const candidate = text.slice(0, mid) + "…";
      if (ctx.measureText(candidate).width <= maxWidth) low = mid + 1;
      else high = mid - 1;
    }
    return text.slice(0, Math.max(0, low - 1)) + "…";
  };

  const retryFetch = () => {
    fetchedDifficulties.current = {};
    xpSentRef.current = false;
    setError(null);
    setGameCompleted(false);
    fetchQuestions(difficulty);
  };

  const restartGame = () => {
    fetchedDifficulties.current = {};
    xpSentRef.current = false;
    setGameCompleted(false);
    setDifficulty("easy");
    setRound(1);
    setScore(0);
    setXp(0);
    setCurrentQuestionIndex(0);
    fetchQuestions("easy");
  };

  if (loading) {
    return <div style={styles.loading}>Loading Round {round} ({difficulty})…</div>;
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorCard}>
          <div style={styles.errorIcon}>⚠️</div>
          <div style={styles.errorTitle}>Unable to Load Quiz</div>
          <div style={styles.errorMessage}>{error}</div>
          <div style={styles.errorActions}>
            <button style={styles.retryButton} onClick={retryFetch}>
              Try Again
            </button>
            <button
              style={styles.backButton}
              onClick={() => window.location.href = '/profile'}
            >
              Go to Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameCompleted) {
    return (
      <div style={styles.completionContainer}>
        <div style={styles.completionCard}>
          <div style={styles.completionIcon}>🏆</div>
          <div style={styles.completionTitle}>Game Completed!</div>
          <div style={styles.completionStats}>
            <div style={styles.statItem}>
              <span style={styles.statLabel}>Total XP Earned:</span>
              <span style={styles.statValue}>{xp}</span>
            </div>
            <div style={styles.statItem}>
              <span style={styles.statLabel}>Final Score:</span>
              <span style={styles.statValue}>{score}/{questions.length}</span>
            </div>
          </div>
          <div style={styles.completionMessage}>
            Your XP has been added to your profile!
          </div>
          <div style={styles.errorActions}>
            <button style={styles.retryButton} onClick={restartGame}>
              Play Again
            </button>
            <button
              style={styles.backButton}
              onClick={() => window.location.href = '/profile'}
            >
              Back to Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>EduQuiz — Asteroid Quiz</div>
        <div style={styles.score}>Score: {score} | XP: {xp}</div>
      </div>
      <div style={styles.canvasArea}>
        <canvas
          ref={canvasRef}
          style={{
            width: displaySize.width + "px",
            height: displaySize.height + "px",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 6,
            background: "#000",
            boxShadow: "0 6px 18px rgba(0,0,0,0.6)",
            display: "block",
          }}
        />
        <div style={styles.instructions}>
          Round {round} ({difficulty}) — Use W/A/S/D to move. Touch the correct asteroid!
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    padding: 18,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    background: "#121212",
    color: "#fff",
    fontFamily: "Inter, Roboto, monospace, system-ui",
  },
  header: {
    width: "100%",
    maxWidth: 1200,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: { fontWeight: 700 },
  score: { color: "#ffd93d", fontWeight: 700 },
  canvasArea: { display: "flex", flexDirection: "column", alignItems: "center" },
  instructions: { marginTop: 12, color: "#dedede", fontFamily: "monospace" },
  loading: {
    minHeight: "60vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontSize: "18px",
  },
  errorContainer: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#121212",
    padding: "20px",
  },
  errorCard: {
    background: "rgba(255, 255, 255, 0.1)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    borderRadius: "12px",
    padding: "40px",
    maxWidth: "500px",
    textAlign: "center",
    color: "#fff",
    backdropFilter: "blur(10px)",
  },
  errorIcon: {
    fontSize: "48px",
    marginBottom: "16px",
  },
  errorTitle: {
    fontSize: "24px",
    fontWeight: "700",
    marginBottom: "16px",
    color: "#ff6b6b",
  },
  errorMessage: {
    fontSize: "16px",
    lineHeight: "1.5",
    marginBottom: "24px",
    color: "#dedede",
  },  
  errorActions: {
    display: "flex",
    gap: "12px",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  retryButton: {
    padding: "12px 24px",
    background: "#4CAF50",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "600",
    transition: "background-color 0.3s ease",
  },
  backButton: {
    padding: "12px 24px",
    background: "rgba(255, 255, 255, 0.1)",
    color: "white",
    border: "1px solid rgba(255, 255, 255, 0.3)",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "600",
    transition: "background-color 0.3s ease",
  },
  completionContainer: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#121212",
    padding: "20px",
  },
  completionCard: {
    background: "rgba(76, 175, 80, 0.1)",
    border: "1px solid rgba(76, 175, 80, 0.3)",
    borderRadius: "12px",
    padding: "40px",
    maxWidth: "500px",
    textAlign: "center",
    color: "#fff",
    backdropFilter: "blur(10px)",
  },
  completionIcon: {
    fontSize: "64px",
    marginBottom: "20px",
  },
  completionTitle: {
    fontSize: "28px",
    fontWeight: "700",
    marginBottom: "24px",
    color: "#4CAF50",
  },
  completionStats: {
    marginBottom: "24px",
  },
  statItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
    padding: "8px 16px",
    background: "rgba(255, 255, 255, 0.05)",
    borderRadius: "6px",
  },
  statLabel: {
    fontSize: "16px",
    color: "#dedede",
  },
  statValue: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#ffd93d",
  },
  completionMessage: {
    fontSize: "16px",
    color: "#4CAF50",
    marginBottom: "24px",
    fontWeight: "600",
  },
};