import React, { useState, useEffect } from "react";
import axios from "axios";

function Login({ setView, setToken, setUsername }) {
  const [username, setUsernameLocal] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Sync state from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUsername = localStorage.getItem("username");
    if (token && savedUsername) {
      setToken(token);
      setUsername(savedUsername);
      setView("profile");
    }
  }, [setToken, setUsername, setView]);

  const login = async () => {
    if (!username || !password) {
      setMsg("Please enter username and password");
      return;
    }

    setLoading(true);
    setMsg("");

    try {
      const res = await axios.post("http://localhost:5000/login/jwt", {
        username,
        password: String(password), // Ensure password is string
      });

      // Save token and username
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("username", username);

      // Update parent state
      setToken(res.data.token);
      setUsername(username);

      // Clear form fields
      setUsernameLocal("");
      setPassword("");

      setMsg(res.data.message);

      // Redirect to profile
      setTimeout(() => setView("profile"), 500);
    } catch (err) {
      console.error("Login error:", err);
      setMsg(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") login();
  };

  const logoutAndSwitch = () => {
    // Clear all tokens and state
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setToken(null);
    setUsername("");
    setView("register");
  };

  return (
    <div>
      <h2>Login - JWT + Password Hashing</h2>

      <input
        placeholder="Username"
        value={username}
        onChange={(e) => setUsernameLocal(e.target.value)}
        onKeyPress={handleKeyPress}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyPress={handleKeyPress}
      />

      <div>
        <button onClick={login} disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <button onClick={logoutAndSwitch}>Create Account</button>
      </div>

      {msg && <p>{msg}</p>}
    </div>
  );
}

export default Login;
