import React, { useState } from "react";
import axios from "axios";

const Quiz = () => {
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const fetchQuestions = async () => {
    try {
      const response = await axios.get("/api/quiz/generate", {
        params: { difficulty: "easy", count: 5 }
      });
      setQuestions(response.data);
      setSelectedAnswers({});
      setShowResults(false);
    } catch (error) {
      console.error("Error fetching questions", error);
    }
  };

  const handleAnswerSelect = (qIndex, option) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [qIndex]: option
    }));
  };

  const checkResults = () => {
    setShowResults(true);
  };

  return (
    <div>
      <button onClick={fetchQuestions} style={{ marginBottom: "20px" }}>
        Load Quiz
      </button>

      {questions.map((q, index) => (
        <div key={index} style={{ marginBottom: "15px", padding: "10px", border: "1px solid #ccc" }}>
          <h3>
            {index + 1}. {q.question} <small>({q.difficulty})</small>
          </h3>
          <div>
            {q.options.map((option, i) => (
              <button
                key={i}
                onClick={() => handleAnswerSelect(index, option)}
                style={{
                  display: "block",
                  margin: "5px 0",
                  backgroundColor:
                    showResults && option === q.answer
                      ? "lightgreen"
                      : showResults && selectedAnswers[index] === option
                      ? "lightcoral"
                      : "white"
                }}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ))}

      {questions.length > 0 && !showResults && (
        <button onClick={checkResults} style={{ marginTop: "10px" }}>
          Submit Answers
        </button>
      )}

      {showResults && (
        <div style={{ marginTop: "20px" }}>
          <h2>Results</h2>
          <p>
            You got{" "}
            {
              questions.filter(
                (q, i) => selectedAnswers[i] && selectedAnswers[i] === q.answer
              ).length
            }{" "}
            out of {questions.length} correct!
          </p>
        </div>
      )}
    </div>
  );
};

export default Quiz;
