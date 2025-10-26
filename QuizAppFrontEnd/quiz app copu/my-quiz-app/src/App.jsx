import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import GoogleCallback from "./pages/GoogleCallback";
import { AuthProvider, useAuth } from "./context/AuthContext";
import VerifyOtpPage from "./pages/VerifyOtpPage";
import AsteroidQuizGame from './components/AsteroidQuizGame';
import QuizSetupPage from "./pages/QuizSetupPage";
import ProfilePage from "./pages/ProfilePage";
import LeaderboardPage from "./pages/LeaderbaordPage";
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  return user ? children : <Navigate to="/auth" />;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/success" element={<GoogleCallback />} />
            <Route path="/quiz" element={<AsteroidQuizGame />} />
          <Route path="*" element={<Navigate to="/" />} />
          <Route path="/verify-otp" element={<VerifyOtpPage />} />
          <Route path="/quiz-setup" element={<QuizSetupPage />} />
          <Route path="/profile" element={<ProfilePage />} />
           <Route path="/leaderboard" element={<LeaderboardPage/>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
