import React, { useState } from "react";
import axios from "axios";

function Register({ setView }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const register = async () => {
    if (!username || !password || !confirmPassword) {
      setMsg("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setMsg("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setMsg("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/register/jwt", {
        username,
        password,
      });

      setMsg(res.data.message);
      setUsername("");
      setPassword("");
      setConfirmPassword("");

      setTimeout(() => setView("login"), 2000);
    } catch (err) {
      console.log(err);
      setMsg(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      register();
    }
  };

  return (
    <div>
      <h2>Register - JWT + Password Hashing</h2>
      <div>
        <input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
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
        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onKeyPress={handleKeyPress}
        />
      </div>
      <div>
        <button onClick={register} disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </button>
        <button onClick={() => setView("login")}>Back to Login</button>
      </div>
      {msg && (
        <div>
          <p>{msg}</p>
        </div>
      )}
    </div>
  );
}

export default Register;
