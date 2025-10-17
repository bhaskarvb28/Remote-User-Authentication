import React, { useState } from "react";
import axios from "axios";

function Register({ setView }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const register = async () => {
    if (!username || !password) {
      setMsg("Please enter both fields");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/register/challenge", {
        username,
        password,
      });
      setMsg(res.data.message);
      setUsername("");
      setPassword("");
      setTimeout(() => setView("login"), 1000);
    } catch (err) {
      setMsg(err.response?.data?.error || "Registration failed");
    }
  };

  return (
    <div>
      <h2>Register (Challenge–Response)</h2>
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
      <button onClick={() => setView("login")}>Back to Login</button>
      {msg && <p>{msg}</p>}
    </div>
  );
}

export default Register;
