import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../styles/authpage.css"; 

export default function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const emailFromState = location.state?.email;
  const queryParams = new URLSearchParams(location.search);
  const emailFromQuery = queryParams.get("email");
  const email = emailFromState || emailFromQuery;

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(
        `http://localhost:4000/api/auth/verify-email?email=${encodeURIComponent(
          email
        )}&otp=${encodeURIComponent(otp)}`,
        {
          method: "POST",
        }
      );

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Verification failed");
      }
      localStorage.removeItem("token");
      setSuccess("Email verified successfully. Redirecting to login page...");
      setTimeout(() => navigate("/login"), 1500); 
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-page">
        <h2>Verify OTP</h2>
        {error && <p className="error-text">{error}</p>}
        {success && <p style={{ color: "#ffdd00" }}>{success}</p>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="otp"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      </div>
    </div>
  );
}
