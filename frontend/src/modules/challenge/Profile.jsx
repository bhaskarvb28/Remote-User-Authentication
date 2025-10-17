import React, { useEffect, useState } from "react";
import axios from "axios";

function Profile({ token, username, logout }) {
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get("http://localhost:5000/profile/challenge", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMsg(res.data.message);
      } catch (err) {
        console.log(err);
        setMsg("Session expired or invalid token");
      }
    };
    fetchProfile();
  }, [token]);

  return (
    <div>
      <h2>Welcome, {username}</h2>
      <p>{msg}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

export default Profile;
