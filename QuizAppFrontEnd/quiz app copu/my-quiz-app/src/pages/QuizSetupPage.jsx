import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/authpage.css";

export default function QuizSetupPage() {
  const navigate = useNavigate();
  const [subject, setSubject] = useState("Science");
  const [difficulty, setDifficulty] = useState("easy");
  const [count, setCount] = useState(5);

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate(
      `/quiz?subject=${encodeURIComponent(subject)}&difficulty=${encodeURIComponent(
        difficulty
      )}&count=${encodeURIComponent(count)}`
    );
  };

  return (
    <div className="auth-page-container">
      <div className="auth-page">
        <h2>🚀 Start Your Quiz</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter Subject (e.g., Science)"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            style={{
              padding: "10px",
              border: "2px solid #ffdd00",
              borderRadius: "5px",
              background: "#111",
              color: "#fff",
              fontSize: "14px",
              fontFamily: "'Press Start 2P', sans-serif",
            }}
          >
            <option value="easy">Easy 🌱</option>
            <option value="medium">Medium ⚡</option>
            <option value="hard">Hard 🔥</option>
          </select>

          <input
            type="number"
            placeholder="No. of Questions"
            min="1"
            max="20"
            value={count}
            onChange={(e) => setCount(e.target.value)}
            required
          />

          <button type="submit">Start Quiz 🚀</button>
        </form>
      </div>
    </div>
  );
}
