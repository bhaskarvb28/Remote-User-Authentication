import React, { useState } from "react";
import axios from "axios";

export default function Register({ setView }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const register = async () => {
    if (!username || !password) {
      setMsg("Enter username & password");
      return;
    }
    try {
      const res = await axios.post("https://localhost:5001/register", {
        username,
        password,
      });
      setMsg(res.data.message);
      setTimeout(() => setView("login"), 1000);
    } catch (err) {
      setMsg(err.response?.data?.error || "Register failed");
    }
  };

  return (
    <div className="login-container">
      <h2>Register (SSL Token)</h2>
      <input
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={register}>Register</button>
      {msg && <p>{msg}</p>}
    </div>
  );
}
