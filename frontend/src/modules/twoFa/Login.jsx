import React, { useState } from "react";
import axios from "axios";

export default function Login({ setView, setUsername, setToken }) {
  const [username, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [msg, setMsg] = useState("");

  const login = async () => {
    try {
      const res = await axios.post("http://localhost:5000/login/2fa", {
        username,
        password,
      });
      setMsg(res.data.message + " (Check console for OTP)");
      setStep(2);
    } catch (err) {
      setMsg(err.response?.data?.error || "Login failed");
    }
  };

  const verifyOtp = async () => {
    try {
      const res = await axios.post("http://localhost:5000/verify-otp/2fa", {
        username,
        otp,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("username", username);
      setToken(res.data.token);
      setUsername(username);
      setMsg(res.data.message);

      setTimeout(() => setView("profile"), 500);
    } catch (err) {
      setMsg(err.response?.data?.error || "OTP verification failed");
    }
  };

  return (
    <div>
      <h2>2FA Login</h2>
      {step === 1 ? (
        <>
          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUser(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button onClick={login}>Send OTP</button>
          <button onClick={() => setView("register")}>Create Account</button>
        </>
      ) : (
        <>
          <p>Enter OTP sent to your registered device (check console)</p>
          <input
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          <button onClick={verifyOtp}>Verify OTP</button>
        </>
      )}
      <p>{msg}</p>
    </div>
  );
}
