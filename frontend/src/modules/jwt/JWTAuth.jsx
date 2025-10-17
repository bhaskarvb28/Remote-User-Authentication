import React, { useState } from "react";
import Login from "./Login";
import Register from "./Register";
import Profile from "./Profile";

export default function JWTAuth() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [view, setView] = useState(token ? "profile" : "login");
  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );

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
        <Profile token={token} logout={logout} username={username} />
      )}
    </div>
  );
}
