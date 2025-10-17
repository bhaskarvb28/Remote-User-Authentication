import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import AuthSelector from "./components/AuthSelector";
import PasswordAuth from "./modules/password/PasswordAuth";
import JWTAuth from "./modules/jwt/JWTAuth";
import TwoFAAuth from "./modules/twoFa/TwoFAAuth";
import ChallengeDemo from "./modules/challenge/ChallengeAuth";
import OAuthAuth from "./modules/OAuth2/OAuthAuth";
// import OAuthCallback from "./modules/OAuth2/OAuthCallback";
import "./styles/App.css"

function App() {
  const [method, setMethod] = useState("");
  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      try {
        const response = await fetch("http://localhost:5000/auth/status", {
          credentials: "include",
        });
        const data = await response.json();

        if (data.authenticated && data.user) {
          setUsername(data.user.username);
          setMethod(data.user.authMethod);
          localStorage.setItem("username", data.user.username);
          localStorage.setItem("method", data.user.authMethod);
        }
      } catch (err) {
        console.log(err);
        console.log("No active session");
      } finally {
        setIsLoading(false);
      }
    };

    verifySession();
  }, []);

  const renderDemo = () => {
    switch (method) {
      case "password":
        return <PasswordAuth />;
      case "jwt":
        return <JWTAuth />;
      case "2fa":
        return <TwoFAAuth />;
      case "challenge":
        return <ChallengeDemo />;
      case "ssl":
        window.location.href = "https://localhost:3001";
        return null;
      case "oauth":
        return <OAuthAuth />;
      default:
        return <p>Please select an authentication method above.</p>;
    }
  };

  if (isLoading) {
    return <p>Loading...</p>;
  }

  return (
          <div className="app-container">
            <div className="left">
              <h2>Remote User Authentication</h2>
              <ol>
                <li>
                  <h3>Password Hashing</h3>
                  <p>
                    Store passwords safely by converting them into irreversible
                    cryptographic hashes.
                  </p>
                </li>
                <li>
                  <h3>JSON Web Token (JWT)</h3>
                  <p>
                    Use digitally signed tokens to verify and manage user
                    sessions securely.
                  </p>
                </li>
                <li>
                  <h3>Two-Factor Authentication (2FA)</h3>
                  <p>
                    Add an extra layer of security by requiring both a password
                    and a one-time code or device confirmation.
                  </p>
                </li>
                <li>
                  <h3>Challenge-Response Authentication</h3>
                  <p>
                    Verify user identity through a dynamic question-answer
                    process that prevents password interception.
                  </p>
                </li>
                <li>
                  <h3>SSL Verification</h3>
                  <p>
                    Encrypt all data transmitted between client and server to
                    prevent eavesdropping and tampering.
                  </p>
                </li>
                <li>
                  <h3>OAuth2</h3>
                  <p>
                    Enable users to log in with trusted third-party providers
                    like Google or GitHub without sharing their passwords.
                  </p>
                </li>
              </ol>
            </div>

            <div className="right">
              <p>{username}</p>
              <AuthSelector setMethod={setMethod} />
              {renderDemo()}

            </div>
          </div>
  );
}

export default App;
