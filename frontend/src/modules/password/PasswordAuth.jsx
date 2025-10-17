import React, { useState } from "react";
import Login from "./Login";
import Register from "./Register";
import Profile from "./Profile";

export default function PasswordAuth() {
  const [view, setView] = useState("login");
  const [username, setUsername] = useState("");

  const logout = () => {
    localStorage.removeItem("username");
    setUsername("");
    setView("login");
  };

  return (
    <div className="login-container">
      {view === "login" && (
        <Login setView={setView} setUsername={setUsername} />
      )}
      {view === "register" && <Register setView={setView} />}
      {view === "profile" && <Profile username={username} logout={logout} />}
    </div>
  );
}
