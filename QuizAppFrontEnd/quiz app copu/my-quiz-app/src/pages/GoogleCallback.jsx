import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function GoogleCallback() {
  const navigate = useNavigate();
  const { handleOAuthCallback } = useAuth();

  useEffect(() => {
   
    const params = new URLSearchParams(window.location.search);
    let token = params.get("token");

    if (!token && window.location.hash) {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      token = hash.get("token");
    }

    if (token) {
      handleOAuthCallback(token);

      navigate("/profile");
    }
  }, [handleOAuthCallback, navigate]);

  return <div>Logging in with Google... please wait</div>;
}
