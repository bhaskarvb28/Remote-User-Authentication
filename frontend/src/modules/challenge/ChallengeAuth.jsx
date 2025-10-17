import React, { useState } from "react";
import Register from "./Register";
import Login from "./Login";
import Profile from "./Profile";

export default function ChallengeAuth() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );
  const [view, setView] = useState(token ? "profile" : "login");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setToken("");
    setUsername("");
    setView("login");
  };

  return (
    <div className="login-container">
      {view === "login" && (
        <Login
          setView={setView}
          setToken={setToken}
          setUsername={setUsername}
        />
      )}
      {view === "register" && <Register setView={setView} />}
      {view === "profile" && (
        <Profile token={token} username={username} logout={logout} />
      )}
    </div>
  );
}
