import React, { useState } from "react";
import axios from "axios";
import "./styles/Login.css"

export default function Login({ setToken, setUsername, setView }) {
  const [username, setUsernameLocal] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const login = async () => {
    if (!username || !password) {
      setMsg("Enter username & password");
      return;
    }
    try {
      const res = await axios.post("https://localhost:5001/login", {
        username,
        password,
      });
      setToken(res.data.token);
      setUsername(username);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("username", username);
      setView("profile");
      setMsg(res.data.message);
    } catch (err) {
      setMsg(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="login-container">
      <h2>Login (SSL Token)</h2>
      <input
        placeholder="Username"
        value={username}
        onChange={(e) => setUsernameLocal(e.target.value)}
      />
      <input
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div>
        <button onClick={login}>Login</button>
        <button onClick={() => setView("register")}>Register</button>
      </div>
      {msg && <p>{msg}</p>}
    </div>
  );
}
