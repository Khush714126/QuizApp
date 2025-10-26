import '../styles/homepage.css';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';

export default function HomePage() {
  const [progress, setProgress] = useState(45); 

  return (
    <>

      <Header />
      <section className='hero-section'>
        <h1>Welcome to QuizX</h1>
        <p>Level up your knowledge. Earn XP. Dominate the leaderboard!</p>

        <Link to="/quiz-setup">
          <button className='cta-button'>Start Quiz</button>
        </Link>

 
        <div className='progress-container'>
          <div 
            className='progress-bar' 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <p className='progress-text'>{progress}% Completed</p>
      </section>

      <footer className='footer'>
        <p>© 2025 QuizX | Powered by Retro Pixels</p>
      </footer>
    </>
  );
}
