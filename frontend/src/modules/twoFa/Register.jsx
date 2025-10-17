import React, { useState } from "react";
import axios from "axios";

export default function Register({ setView }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const [step, setStep] = useState(1); // 1 = enter details, 2 = enter OTP

  const register = async () => {
    try {
      const res = await axios.post("http://localhost:5000/register/2fa", {
        username,
        password,
        email,
      });
      setMsg(res.data.message);
      setStep(2); // move to OTP step
    } catch (err) {
      setMsg(err.response?.data?.error || "Registration failed");
    }
  };

    const verifyOtp = async () => {
      try {
        const res = await axios.post(
          "http://localhost:5000/verify-otp/registration",
          {
            email,
            otp,
          }
        );
        setMsg(res.data.message);
        setTimeout(() => setView("login"), 1000);
      } catch (err) {
        setMsg(err.response?.data?.error || "OTP verification failed");
      }
    };

    return (
      <div>
        {step === 1 && (
          <>
            <h2>2FA Register</h2>
            <input
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button onClick={register}>Register</button>
            <button onClick={() => setView("login")}>Back to Login</button>
          </>
        )}

        {step === 2 && (
          <>
            <h2>Enter OTP</h2>
            <input
              placeholder="OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <button onClick={verifyOtp}>Verify OTP</button>
            <button onClick={() => setView("login")}>Back to Login</button>
          </>
        )}

        <p>{msg}</p>
      </div>
    );
}
