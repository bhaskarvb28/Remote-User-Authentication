import React from "react";

export default function Profile({ username, token, logout }) {
  return (
    <div>
      <h2>Welcome, {username}</h2>
      <p>2FA Authentication Successful!</p>
      <p>JWT Token: {token}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
