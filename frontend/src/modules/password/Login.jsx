import React, { useState } from "react";
import axios from "axios";

function Login({ setView, setUsername }) {
  const [username, setUsernameLocal] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!username || !password) {
      setMsg("Please enter username and password");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/login/password", {
        username,
        password,
      });

      setMsg(res.data.message);
      localStorage.setItem("username", username);
      setUsername(username);
      setUsernameLocal("");
      setPassword("");

      setTimeout(() => setView("profile"), 1500);
    } catch (err) {
      console.log("Login error:", err);
      setMsg(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      login();
    }
  };

  return (
    <div>
      <h2>Login - Password Hashing Only</h2>
      <div>
        <input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsernameLocal(e.target.value)}
          onKeyPress={handleKeyPress}
        />
      </div>
      <div>
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyPress={handleKeyPress}
        />
      </div>
      <div>
        <button onClick={login} disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <button onClick={() => setView("register")}>Create Account</button>
      </div>
      {msg && (
        <div>
          <p>{msg}</p>
        </div>
      )}
    </div>
  );
}

export default Login;
