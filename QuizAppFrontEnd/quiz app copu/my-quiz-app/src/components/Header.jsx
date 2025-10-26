import { useAuth } from "../context/AuthContext";
import "../styles/header.css";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

// --- Font Awesome Imports ---
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrophy, faUser, faRightFromBracket, faRightToBracket, faUserPlus } from '@fortawesome/free-solid-svg-icons';

export default function Header() {
  const { logout } = useAuth();
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("userInfo"));

  useEffect(() => {
    const handleStorageChange = () => {
      setIsLoggedIn(!!localStorage.getItem("userInfo"));
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("userInfo");
    setIsLoggedIn(false);
  };

  return (
    <header className="header">
      <Link to="/" style={{ textDecoration: 'none' }}>
        <h1 className="web-title">🎓 QuizX</h1>
      </Link>

      <div className="header-buttons">
        {isLoggedIn ? (
          <>
            <Link to="/leaderboard" className="header-button"> {/* Use a generic class for styling */}
              <FontAwesomeIcon icon={faTrophy} className="button-icon" /> {/* Icon */}
              Leaderboard
            </Link>
            <Link to="/profile" className="header-button"> {/* Use a generic class */}
              <FontAwesomeIcon icon={faUser} className="button-icon" /> {/* Icon */}
              Profile
            </Link>
            <button className="header-button" onClick={handleLogout}> {/* Use a generic class */}
              <FontAwesomeIcon icon={faRightFromBracket} className="button-icon" /> {/* Icon */}
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/auth?mode=login" className="header-button"> {/* Use a generic class */}
              <FontAwesomeIcon icon={faRightToBracket} className="button-icon" /> {/* Icon */}
              Login
            </Link>
            <Link to="/auth?mode=signup" className="header-button"> {/* Use a generic class */}
              <FontAwesomeIcon icon={faUserPlus} className="button-icon" /> {/* Icon */}
              Sign Up
            </Link>
          </>
        )}
      </div>
    </header>
  );
}