import React, { useState } from "react";
import axios from "axios";

export default function Profile({ token, username, logout }) {
  const [msg, setMsg] = useState("");

  const fetchProfile = async () => {
    try {
      const res = await axios.get("https://localhost:5001/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMsg(res.data.message);
    } catch (err) {
      setMsg(err.response?.data?.error || "Failed to fetch profile");
    }
  };

  return (
    <div className="login-container">
      <h2>Welcome, {username}!</h2>
      <button onClick={fetchProfile}>Fetch Profile</button>
      <button onClick={logout}>Logout</button>
      {msg && <p>{msg}</p>}
    </div>
  );
}
