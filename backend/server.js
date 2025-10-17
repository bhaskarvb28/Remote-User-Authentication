const express = require("express");
const bcrypt = require("bcrypt");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const session = require("express-session");
require("dotenv").config();

const { sendOtpEmail } = require("./mailer");

// ====================================================================
// CONFIGURATION
// ====================================================================
const app = express();
const PORT = process.env.PORT || 5000;
const USERS_FILE = path.join(__dirname, "users.json");
const SECRET_KEY = process.env.JWT_SECRET || "your_secret_key";

// Ensure users.json exists
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([]));
  console.log("✅ Created users.json file");
}

// ====================================================================
// MIDDLEWARE SETUP (ORDER MATTERS!)
// ====================================================================

// 1. CORS
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// 2. Body parsers
app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Session middleware (BEFORE passport)
app.use(
  session({
    secret: process.env.SESSION_SECRET || "your_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      httpOnly: true,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

// 4. Passport (AFTER session)
app.use(passport.initialize());
app.use(passport.session());

// 5. Debug middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// ====================================================================
// PASSPORT CONFIGURATION
// ====================================================================

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:5000/auth/google/callback",
    },
    (accessToken, refreshToken, profile, done) => {
      console.log("✅ Google Profile received:", profile.displayName);

      try {
        const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
        let user = users.find((u) => u.id === profile.id);

        if (!user) {
          user = {
            id: profile.id,
            username: profile.displayName,
            email: profile.emails?.[0]?.value,
            authMethod: "oauth",
            disabled: false,
            createdAt: new Date().toISOString(),
          };
          users.push(user);
          fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
          console.log("✅ New OAuth user created:", user.username);
        }

        return done(null, user);
      } catch (err) {
        console.error("Error in GoogleStrategy:", err);
        return done(err);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  console.log("🔹 Serializing user:", user.username || user.id);
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  try {
    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    const user = users.find((u) => u.id === id);
    console.log("🔹 Deserializing user:", user?.username || "NOT FOUND");
    done(null, user);
  } catch (err) {
    console.error("Deserialization error:", err);
    done(err);
  }
});

// ====================================================================
// PASSWORD AUTHENTICATION
// ====================================================================

app.post("/register/password", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: "Username and password required" });

    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    if (users.find((u) => u.username === username))
      return res.status(400).json({ error: "User already exists" });

    const hashedPassword = await bcrypt.hash(String(password), 10);

    users.push({
      username,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      authMethod: "password",
      disabled: false,
    });

    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
    res.json({
      message: "User registered successfully with password hashing!",
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Server error during registration" });
  }
});

app.post("/login/password", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: "Username and password required" });

    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    const user = users.find(
      (u) => u.username === username && u.authMethod === "password"
    );
    if (!user) return res.status(400).json({ error: "User not found" });

    const valid = await bcrypt.compare(String(password), user.password);
    if (!valid) return res.status(401).json({ error: "Invalid password" });

    res.json({
      message: `Login successful! Welcome ${username}`,
      authenticated: true,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error during login" });
  }
});

app.get("/profile/password", (req, res) => {
  res.json({ message: "Password authentication verified successfully!" });
});

// ====================================================================
// JWT AUTHENTICATION
// ====================================================================

app.post("/register/jwt", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: "Username and password required" });

    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    if (users.find((u) => u.username === username))
      return res.status(400).json({ error: "User already exists" });

    const hashedPassword = await bcrypt.hash(String(password), 10);

    const newUser = {
      username,
      password: hashedPassword,
      authMethod: "jwt",
      createdAt: new Date().toISOString(),
      disabled: false,
    };

    users.push(newUser);
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

    const token = jwt.sign({ username: newUser.username }, SECRET_KEY, {
      expiresIn: "1h",
    });
    res.json({
      message: "User registered successfully! (JWT + Password Hashing)",
      token,
    });
  } catch (err) {
    console.error("JWT Register error:", err);
    res.status(500).json({ error: "Server error during JWT registration" });
  }
});

app.post("/login/jwt", async (req, res) => {
  try {
    const { username, password } = req.body;

    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    const user = users.find(
      (u) => u.username === username && u.authMethod === "jwt"
    );
    if (!user)
      return res.status(400).json({ error: "User not found or not JWT user" });

    const valid = await bcrypt.compare(String(password), user.password);
    if (!valid) return res.status(401).json({ error: "Invalid password" });

    const token = jwt.sign({ username: user.username }, SECRET_KEY, {
      expiresIn: "1h",
    });
    res.json({ message: "JWT login successful!", token });
  } catch (err) {
    console.error("JWT Login error:", err);
    res.status(500).json({ error: "Server error during JWT login" });
  }
});

app.get("/profile/jwt", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader)
    return res.status(401).json({ error: "Missing authorization header" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    res.json({
      message: `JWT authentication verified successfully! Welcome ${decoded.username}`,
    });
  } catch (err) {
    console.error("JWT verify error:", err);
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

// ====================================================================
// 2FA (TWO FACTOR AUTHENTICATION)
// ====================================================================

const otpStore = {};
const registrationOtpStore = {};

app.post("/register/2fa", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password)
      return res
        .status(400)
        .json({ error: "Username, email and password required" });

    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    if (users.find((u) => u.username === username))
      return res.status(400).json({ error: "User already exists" });

    const hashedPassword = await bcrypt.hash(String(password), 10);

    users.push({
      username,
      email,
      password: hashedPassword,
      authMethod: "2fa",
      verified: false,
      disabled: false,
      createdAt: new Date().toISOString(),
    });

    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

    const otp = Math.floor(100000 + Math.random() * 900000);
    registrationOtpStore[email] = {
      code: otp,
      expires: Date.now() + 5 * 60 * 1000,
    };
    await sendOtpEmail(email, otp);

    res.json({
      message: "Registered successfully! Check your email for OTP.",
      email,
    });
  } catch (err) {
    console.error("2FA Register error:", err);
    res.status(500).json({ error: "Server error during 2FA registration" });
  }
});

app.post("/login/2fa", async (req, res) => {
  try {
    const { username, password } = req.body;

    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    const user = users.find(
      (u) => u.username === username && u.authMethod === "2fa"
    );
    if (!user || !user.verified)
      return res
        .status(400)
        .json({ error: "User not verified or not 2FA user" });

    const valid = await bcrypt.compare(String(password), user.password);
    if (!valid) return res.status(401).json({ error: "Invalid password" });

    const otp = Math.floor(100000 + Math.random() * 900000);
    otpStore[username] = otp;

    const emailSent = await sendOtpEmail(user.email, otp);
    if (!emailSent)
      return res.status(500).json({ error: "Failed to send OTP email" });

    res.json({ message: "OTP sent successfully to your email" });
  } catch (err) {
    console.error("2FA Login error:", err);
    res.status(500).json({ error: "Server error during 2FA login" });
  }
});

app.post("/verify-otp/registration", (req, res) => {
  const { email, otp } = req.body;
  const record = registrationOtpStore[email];
  if (!record) return res.status(400).json({ error: "No OTP found" });
  if (record.expires < Date.now())
    return res.status(400).json({ error: "OTP expired" });
  if (String(record.code) !== String(otp))
    return res.status(401).json({ error: "Invalid OTP" });

  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  const user = users.find((u) => u.email === email);
  if (!user) return res.status(400).json({ error: "User not found" });
  user.verified = true;
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

  delete registrationOtpStore[email];
  res.json({ message: "Registration verified! You can now log in." });
});

app.post("/verify-otp/2fa", (req, res) => {
  try {
    const { username, otp } = req.body;
    if (!otpStore[username])
      return res.status(400).json({ error: "No OTP found for user" });
    if (String(otpStore[username]) !== String(otp))
      return res.status(401).json({ error: "Invalid OTP" });

    delete otpStore[username];
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });
    res.json({ message: "2FA verification successful!", token });
  } catch (err) {
    console.error("2FA Verify error:", err);
    res.status(500).json({ error: "Server error during OTP verification" });
  }
});

app.get("/profile/2fa", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader)
    return res.status(401).json({ error: "Missing authorization header" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    res.json({
      message: `2FA authentication verified successfully! Welcome ${decoded.username}`,
    });
  } catch (err) {
    console.error("2FA token verify error:", err);
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

// ====================================================================
// CHALLENGE-RESPONSE AUTHENTICATION
// ====================================================================

let challengeStore = {};

app.post("/register/challenge", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: "Username and password required" });

    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    if (users.find((u) => u.username === username))
      return res.status(400).json({ error: "User already exists" });

    const hashedPassword = crypto
      .createHash("sha256")
      .update(password)
      .digest("hex");

    users.push({
      username,
      password: hashedPassword,
      authMethod: "challenge",
      disabled: false,
      createdAt: new Date().toISOString(),
    });

    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

    res.json({ message: "Challenge-Response user registered securely!" });
  } catch (err) {
    console.error("Challenge Register error:", err);
    res.status(500).json({ error: "Server error during registration" });
  }
});

app.post("/challenge/initiate", (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: "Username required" });

  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  const user = users.find(
    (u) => u.username === username && u.authMethod === "challenge"
  );
  if (!user)
    return res
      .status(400)
      .json({ error: "User not found or not a challenge user" });

  const challenge = crypto.randomBytes(16).toString("hex");
  challengeStore[username] = challenge;
  console.log(`Challenge for ${username}: ${challenge}`);

  res.json({ challenge });
});

app.post("/challenge/verify", (req, res) => {
  try {
    const { username, response } = req.body;
    if (!username || !response)
      return res.status(400).json({ error: "Username and response required" });

    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    const user = users.find(
      (u) => u.username === username && u.authMethod === "challenge"
    );
    if (!user)
      return res
        .status(400)
        .json({ error: "User not found or not challenge-based" });

    const challenge = challengeStore[username];
    if (!challenge)
      return res.status(400).json({ error: "No active challenge for user" });

    const key = Buffer.from(user.password, "hex");
    const hmac = crypto.createHmac("sha256", key);
    hmac.update(challenge);
    const expectedResponse = hmac.digest("hex");

    if (response !== expectedResponse)
      return res.status(401).json({ error: "Invalid challenge response" });

    delete challengeStore[username];
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });

    res.json({ message: "Challenge-Response verified successfully!", token });
  } catch (err) {
    console.error("Challenge verify error:", err);
    res.status(500).json({ error: "Server error during verification" });
  }
});

app.get("/profile/challenge", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader)
    return res.status(401).json({ error: "Missing authorization header" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    res.json({
      message: `Challenge-Response authentication verified successfully! Welcome ${decoded.username}`,
    });
  } catch (err) {
    console.error("Challenge token verify error:", err);
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

// ====================================================================
// OAUTH2 GOOGLE
// ====================================================================

app.get(
  "/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "http://localhost:5173/?error=auth_failed",
  }),
  (req, res) => {
    console.log("✅ OAuth callback - User authenticated:", req.user.username);
    res.redirect("http://localhost:5173/dashboard");
  }
);

app.get("/auth/me", (req, res) => {
  console.log("🔍 /auth/me - req.user:", req.user?.username || "NO USER");

  if (!req.user) {
    return res.status(401).json({
      authenticated: false,
      error: "Not authenticated",
    });
  }

  try {
    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    const currentUser = users.find((u) => u.id === req.user.id);

    if (!currentUser || currentUser.disabled === true) {
      console.log("❌ User not found or disabled");
      req.logout((err) => {
        if (err) console.error("Logout error:", err);
      });
      return res.status(401).json({
        authenticated: false,
        error: "User no longer exists",
      });
    }

    res.json({
      authenticated: true,
      user: {
        id: currentUser.id,
        username: currentUser.username,
        email: currentUser.email,
        authMethod: currentUser.authMethod,
      },
    });
  } catch (err) {
    console.error("Error reading users file:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/profile/oauth", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    const user = users.find((u) => u.id === req.user.id);

    if (!user || user.disabled === true) {
      req.logout(() => {});
      return res.status(401).json({ error: "User not found" });
    }

    res.json({
      message: `OAuth verified! Welcome ${user.username}`,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        authMethod: user.authMethod,
      },
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/logout", (req, res) => {
  console.log("🔴 Logging out user");
  req.logout((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Logged out successfully" });
  });
});

app.get(
  "/auth/google/select-account",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    prompt: "select_account",
  })
);

// ====================================================================
// HEALTH CHECK & TEST
// ====================================================================

app.get("/health", (req, res) => {
  res.json({ status: "Backend running on port 5000" });
});

app.get("/test", (req, res) => {
  res.json({ message: "Server is running!" });
});

// ====================================================================
// START SERVER
// ====================================================================

app.listen(PORT, () => {
  console.log(`\n✅ Backend running on http://localhost:${PORT}`);
  console.log(`📝 Users file: ${USERS_FILE}`);
  console.log(
    `🔐 Auth methods: password, JWT, 2FA, Challenge-Response, OAuth2\n`
  );
});
