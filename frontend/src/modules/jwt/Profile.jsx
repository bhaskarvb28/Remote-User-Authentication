import React, { useState, useEffect } from "react";
import axios from "axios";

function Profile({ token, username, logout }) {
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [loginTime, setLoginTime] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://localhost:5000/profile/jwt", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMsg(res.data.message);
        setLoginTime(new Date().toLocaleString());
      } catch (err) {
        console.log("Profile error:", err);
        setMsg("Access denied. Please login again.");
        setTimeout(() => logout(), 2000);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  if (loading) {
    return (
      <div>
        <p className="profile-loading">Loading profile...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="profile-title">User Profile</h2>

      <div className="profile-card">
        <p>
          <strong>Username:</strong> {username || "User"}
        </p>
        <p>
          <strong>Auth Method:</strong> JWT + Password Hashing
        </p>
        <p>
          <strong>Login Time:</strong> {loginTime}
        </p>
        <p>
          <strong>Status:</strong> {msg}
        </p>
        <p className="profile-token">
          <strong>Token:</strong> {token.substring(0, 50)}...
        </p>
      </div>

      <button className="login-btn" onClick={logout}>
        Logout
      </button>

      <p className="profile-note">
        Note: JWT token expires in 1 hour. Password is securely hashed with
        bcrypt.
      </p>
    </div>
  );
}

export default Profile;
