import React, { useState } from "react";
import Register from "./Register";
import Login from "./Login";
import Profile from "./Profile";

export default function TwoFAAuth() {
  const [view, setView] = useState("login");
  const [username, setUsername] = useState("");
  const [token, setToken] = useState("");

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
          setUsername={setUsername}
          setToken={setToken}
        />
      )}
      {view === "register" && <Register setView={setView} />}
      {view === "profile" && (
        <Profile username={username} token={token} logout={logout} />
      )}
    </div>
  );
}
