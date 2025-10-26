import React, { createContext, useState, useContext, useEffect } from "react";

const AuthContext = createContext({});

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";


function parseJwt(token) {
  if (!token) return null;
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error("Failed to parse JWT", e);
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // { email, role, token }
  const [loading, setLoading] = useState(true);

 
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const claims = parseJwt(token);
      setUser({
        token,
        email: claims?.sub || claims?.email || null,
        role: claims?.role || null,
      });
    }
    setLoading(false);
  }, []);

  // Login
  const login = async (email, password) => {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || "Invalid credentials");
    }

    const data = await res.json();
    const token = data.token;
    localStorage.setItem("token", token);

    const claims = parseJwt(token);
    const userInfo = {
      token,
      email: claims?.sub || claims?.email || email,
      role: claims?.role || null,
    };
    setUser(userInfo);
    localStorage.setItem("userInfo", JSON.stringify(userInfo));
    return userInfo;
  };

  // Signup
  const signup = async (email, password) => {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({email, password }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || "Signup failed");
    }

    const data = await res.json();
    const token = data.token;
    localStorage.setItem("token", token);

    const claims = parseJwt(token);
    const userInfo = {
      token,
      email: claims?.sub || claims?.email || email,
      role: claims?.role || null,
    };
    setUser(userInfo);
    localStorage.setItem("userInfo", JSON.stringify(userInfo));
    return userInfo;
  };

  // Logout
  const logout = async () => {
    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      });
    } catch (err) {
      console.warn("Logout error (ignored):", err);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("userInfo");
      setUser(null);
      window.location.href = "/login";
    }
  };

  
  const googleLogin = () => {
    window.location.href = `${API_BASE}/oauth2/authorization/google`;
  };

  // Handle OAuth callback
  const handleOAuthCallback = (token) => {
    if (!token) return null;
    localStorage.setItem("token", token);
    const claims = parseJwt(token);
    const userInfo = {
      token,
      email: claims?.sub || claims?.email || null,
      role: claims?.role || null,
    };
    setUser(userInfo);
    localStorage.setItem("userInfo", JSON.stringify(userInfo));
    return userInfo;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        logout,
        googleLogin,
        handleOAuthCallback,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
