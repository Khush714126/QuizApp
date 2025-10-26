import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import GoogleLoginButton from "../components/GoogleLoginButton";
import "../styles/authpage.css";

export default function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mode, setMode] = useState("login");
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { login, signup, googleLogin } = useAuth();
  const navigate = useNavigate();

  
  useEffect(() => {
    const urlMode = searchParams.get("mode");
    if (urlMode === "signup" || urlMode === "login") {
      setMode(urlMode);
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (mode === "login") {
        await login(formData.email, formData.password);
        navigate("/");
      } else {
        await signup(formData.email, formData.password);
        navigate("/verify-otp", { state: { email: formData.email } });
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    googleLogin();
  };

  
  const toggleMode = (newMode) => {
    setMode(newMode);
    setSearchParams({ mode: newMode });
    setError(""); 
  };

  return (
    <div className="auth-page-container">
      <div className="auth-page">
        <h2>{mode === "login" ? "Login" : "Signup"}</h2>
        {error && <p className="error-text">{error}</p>}
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Signup"}
          </button>
        </form>

        <hr className="hr"/>
        <GoogleLoginButton/>

        <div className="toggle-auth">
          {mode === "login" ? (
            <p>
              Don't have an account?{" "}
              <button 
                type="button" 
                className="toggle-button" 
                onClick={() => toggleMode("signup")}
              >
                Signup
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <button 
                type="button" 
                className="toggle-button" 
                onClick={() => toggleMode("login")}
              >
                Login
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}