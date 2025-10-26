import React, { useState } from 'react';
import "../styles/quiz.css";

export default function Quiz() {
  const [difficulty, setDifficulty] = useState('easy');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const fetchQuestions = async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo"));
  if (!userInfo?.token) {
    alert("Please login first!");
    return;
  }

  setLoading(true);
  setScore(null);
  try {
    const res = await fetch(`http://localhost:4000/api/quiz/generate?difficulty=${difficulty}&count=5`, {
      headers: {
        "Authorization": `Bearer ${userInfo.token}`, // ✅ Send token
        "Content-Type": "application/json"
      },
    });
    const data = await res.json();
    setQuestions(data);
    setSelectedAnswers({});
  } catch (err) {
    console.error("Error fetching questions:", err);
  }
  setLoading(false);
};
  const handleAnswer = (index, answer) => {
    setSelectedAnswers({ ...selectedAnswers, [index]: answer });
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q, i) => {
      if (selectedAnswers[i] === q.answer) correct++;
    });
    setScore(correct);
  };

  return (
    <div className="quiz-container">
      <div className="controls">
        <label>Select Difficulty:</label>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <button onClick={fetchQuestions} disabled={loading}>
          {loading ? 'Loading...' : 'Start Game'}
        </button>
      </div>

      {questions.length > 0 && (
        <div className="questions-list">
          {questions.map((q, index) => (
            <div key={index} className="question-card">
              <h3>{q.question}</h3>
              <div className="options">
                {q.options.map((opt, idx) => (
                  <button
                    key={idx}
                    className={`option-btn ${selectedAnswers[index] === opt ? 'selected' : ''}`}
                    onClick={() => handleAnswer(index, opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button className="submit-btn" onClick={calculateScore}>
            Submit Answers
          </button>
        </div>
      )}

      {score !== null && (
        <div className="score-board">
          <h2>Your Score: {score}/{questions.length}</h2>
          <p>{score === questions.length ? '🎉 Perfect!' : 'Keep practicing!'}</p>
        </div>
      )}
    </div>
  );
}
