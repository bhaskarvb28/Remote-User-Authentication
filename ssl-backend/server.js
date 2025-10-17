const express = require("express");
const https = require("https");
const fs = require("fs");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const app = express();
app.use(express.json());
app.use(cors({ origin: "https://localhost:3001" }));

const USERS = []; // in-memory users
const SECRET_KEY = "ssl-demo-secret";

// Register endpoint
app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: "Username & password required" });

  const hashed = await bcrypt.hash(password, 10);
  USERS.push({ username, password: hashed });
  res.json({ message: "User registered!" });
});

// Login endpoint
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = USERS.find((u) => u.username === username);
  if (!user)
    return res.status(400).json({ error: "Invalid username or password" });

  const match = await bcrypt.compare(password, user.password);
  if (!match)
    return res.status(401).json({ error: "Invalid username or password" });

  const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });
  res.json({ message: "Login successful!", token });
});

// Protected profile endpoint
app.get("/profile", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Token required" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    res.json({
      message: `Welcome ${decoded.username}! This is SSL-protected data.`,
    });
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

// HTTPS options
const options = {
  key: fs.readFileSync("D:/SCOPE/SSLandTLS/server.key"),
  cert: fs.readFileSync("D:/SCOPE/SSLandTLS/server.crt"),
};

// Start HTTPS server
https.createServer(options, app).listen(5001, () => {
  console.log("SSL Backend running at https://localhost:5001");
});
