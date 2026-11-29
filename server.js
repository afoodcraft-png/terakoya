// server.js
const fs = require("fs");
const path = require("path");
const express = require("express");
const cookieSession = require("cookie-session");
const bcrypt = require("bcryptjs");
const store = require("./lib/store");

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data-store");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Secret untuk menandatangani cookie session. Dibuat sekali dan disimpan
// di data-store supaya sesi login tidak hilang setiap kali server direstart.
const SECRET_FILE = path.join(DATA_DIR, "session_secret.txt");
let SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET) {
  if (fs.existsSync(SECRET_FILE)) {
    SESSION_SECRET = fs.readFileSync(SECRET_FILE, "utf8").trim();
  } else {
    SESSION_SECRET = require("crypto").randomBytes(32).toString("hex");
    fs.writeFileSync(SECRET_FILE, SESSION_SECRET);
  }
}

const app = express();
app.use(express.json());
app.use(
  cookieSession({
    name: "terakoya_session",
    keys: [SESSION_SECRET],
    maxAge: 90 * 24 * 60 * 60 * 1000, // 90 hari
    sameSite: "lax",
  })
);

function requireAuth(req, res, next) {
  if (!req.session || !req.session.username) {
    return res.status(401).json({ error: "Belum login" });
  }
  next();
}

// ---------- AUTH ----------
app.post("/api/register", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "Username dan password wajib diisi" });
  }
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    return res.status(400).json({ error: "Username 3-20 karakter, huruf/angka/underscore saja" });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password minimal 6 karakter" });
  }
  const existing = store.getUser(username);
  if (existing) {
    return res.status(409).json({ error: "Username sudah dipakai" });
  }
  const hash = bcrypt.hashSync(password, 10);
  const user = store.createUser(username, hash);
  req.session.username = username;
  res.json({ user: store.publicUser(user) });
});

app.post("/api/login", (req, res) => {
  const { username, password } = req.body || {};
  const user = store.getUser(username);
  if (!user || !bcrypt.compareSync(password || "", user.passwordHash)) {
    return res.status(401).json({ error: "Username atau password salah" });
  }
  req.session.username = username;
  res.json({ user: store.publicUser(user) });
});

app.post("/api/logout", (req, res) => {
  req.session = null;
  res.json({ ok: true });
});

app.get("/api/me", (req, res) => {
  if (!req.session || !req.session.username) {
    return res.json({ user: null });
  }
  const user = store.getUser(req.session.username);
  if (!user) {
    req.session = null;
    return res.json({ user: null });
  }
  res.json({ user: store.publicUser(user) });
});

// ---------- JAWABAN (SRS + statistik + target harian) ----------
app.post("/api/answer", requireAuth, (req, res) => {
  const { itemId, level, correct, noSrs } = req.body || {};
  if (typeof itemId !== "string" || !itemId || itemId.length > 200 || typeof level !== "string" || typeof correct !== "boolean") {
    return res.status(400).json({ error: "Data jawaban tidak valid" });
  }
  const user = store.recordAnswer(req.session.username, { itemId, level, correct, noSrs: !!noSrs });
  res.json({ user: store.publicUser(user) });
});

app.post("/api/settings", requireAuth, (req, res) => {
  const { dailyGoal, blur } = req.body || {};
  const user = store.setSettings(req.session.username, { dailyGoal, blur });
  res.json({ user: store.publicUser(user) });
});

app.post("/api/placement", requireAuth, (req, res) => {
  const { result } = req.body || {};
  if (!result) return res.status(400).json({ error: "Data hasil tes tidak ada" });
  const user = store.setPlacement(req.session.username, result);
  res.json({ user: store.publicUser(user) });
});

// ---------- STATIC FRONTEND ----------
app.use(express.static(path.join(__dirname, "public")));
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Terakoya jalan di http://localhost:${PORT}`);
  console.log(`Data pengguna disimpan di: ${DATA_DIR}`);
});
