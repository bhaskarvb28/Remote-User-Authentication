import React, { useState, useEffect } from "react";
import axios from "axios";
import CryptoJS from "crypto-js"; // crypto-js for HMAC

function Login({ setView, setToken, setUsername }) {
  const [username, setUsernameLocal] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Check if user is already logged in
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
      // Step 1: Get challenge from backend
      const { data: initData } = await axios.post(
        "http://localhost:5000/challenge/initiate",
        { username }
      );
      const challenge = initData.challenge;

      // Step 2: Generate HMAC-SHA256(challenge, SHA256(password))
      const passwordHash = CryptoJS.SHA256(password); // WordArray
      const response = CryptoJS.HmacSHA256(challenge, passwordHash).toString(
        CryptoJS.enc.Hex
      );

      // Step 3: Send response for verification
      const { data: verifyData } = await axios.post(
        "http://localhost:5000/challenge/verify",
        { username, response }
      );

      // Step 4: Save token & username
      localStorage.setItem("token", verifyData.token);
      localStorage.setItem("username", username);
      setToken(verifyData.token);
      setUsername(username);

      setMsg(verifyData.message);
      setTimeout(() => setView("profile"), 700);
    } catch (err) {
      console.error("Login error:", err);
      setMsg(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Login (Challenge–Response)</h2>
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
      <button onClick={login} disabled={loading}>
        {loading ? "Verifying..." : "Login"}
      </button>
      <button onClick={() => setView("register")}>Create Account</button>
      {msg && <p>{msg}</p>}
    </div>
  );
}

export default Login;
