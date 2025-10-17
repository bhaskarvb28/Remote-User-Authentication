import React, { useState } from "react";
import Login from "./Login";
import Register from "./Register";
import Profile from "./Profile";

export default function SSLAuth() {
  // load token/username from localStorage if already logged in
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
    <div>
      {view === "login" && (
        <Login
          setToken={setToken}
          setUsername={setUsername}
          setView={setView}
        />
      )}
      {view === "register" && <Register setView={setView} />}
      {view === "profile" && (
        <Profile token={token} username={username} logout={logout} />
      )}
    </div>
  );
}
