// ====================================================================
// ✅ FIXED FRONTEND - OAuthAuth.jsx (Updated)
// ====================================================================

import React, { useState, useEffect } from "react";

export default function OAuthAuth() {
  const [view, setView] = useState("login");
  const [username, setUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // ✅ Verify session on mount - never trust URL params
    const verifySession = async () => {
      try {
        const response = await fetch("http://localhost:5000/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          setUsername(data.user.username);
          setView("profile");
        }
      } catch (err) {
        console.error("Session verification failed:", err);
      }
    };

    verifySession();
  }, []);

  const loginWithGoogle = () => {
    setIsLoading(true);
    setError("");
    window.location.href = "http://localhost:5000/auth/google";
  };

  const loginWithDifferentAccount = () => {
    setIsLoading(true);
    setError("");
    window.location.href = "http://localhost:5000/auth/google/select-account";
  };

  const logout = () => {
    setView("login");
    setUsername("");
    setError("");
  };

  const verifySessionButton = async () => {
    try {
      const response = await fetch("http://localhost:5000/profile/oauth", {
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        console.log(data.message);
        setError(""); // Clear error if verification succeeds
      } else {
        setError("Session verification failed");
      }
    } catch (err) {
      setError("Error verifying session: " + err.message);
    }
  };

  return (
    <div className="login-container">
      {view === "login" && (
        <div className="oauth-login">
          <h2 className="login-title">OAuth2 Login</h2>
          <p className="login-subtitle">Sign in with your Google account</p>

          {error && <div className="login-msg error">{error}</div>}

          <button
            className="login-btn google-btn"
            onClick={loginWithGoogle}
            disabled={isLoading}
          >
            <img src="/google.svg" alt="Google" className="google-icon" />
            {isLoading ? "Redirecting..." : "Login with Google"}
          </button>

          <button
            className="login-btn secondary"
            onClick={loginWithDifferentAccount}
          >
            Use Different Google Account
          </button>
        </div>
      )}

      {view === "profile" && (
        <div className="oauth-profile">
          <h2 className="login-title">Welcome!</h2>
          <div className="profile-info">
            <p>Logged in as:</p>
            <p className="username">{username}</p>
            <p>OAuth2 • Google</p>
          </div>

          {error && <div className="login-msg error">{error}</div>}

          <button className="login-btn" onClick={verifySessionButton}>
            ✓ Verify Session
          </button>

          <button className="login-btn secondary" onClick={logout}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
