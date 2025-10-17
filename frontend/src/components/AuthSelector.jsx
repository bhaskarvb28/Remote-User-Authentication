import React from "react";
import "../styles/AuthSelector.css";

function AuthSelector({ setMethod }) {
  return (
    <div className="auth-selector">
      <h2>Select Authentication Method</h2>
      <p className="hint">
        Choose a method below to explore how each authentication flow works.
      </p>

      <select
        className="auth-dropdown"
        onChange={(e) => setMethod(e.target.value)}
        defaultValue=""
      >
        <option value="" disabled>
          -- Select an authentication method --
        </option>
        <option value="password">Password Hashing Only</option>
        <option value="jwt">JWT Token + Password Hashing</option>
        <option value="2fa">Two-Factor Authentication (2FA)</option>
        <option value="challenge">Challenge-Response</option>
        <option value="ssl">SSL Verification</option>
        <option value="oauth">OAuth2</option>
      </select>
    </div>
  );
}

export default AuthSelector;
