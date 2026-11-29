// lib/store.js
// Penyimpanan JSON lokal + logika SRS, target harian, streak (dengan freeze).
// Semua operasi sinkron, jadi tidak ada race condition antar request.

const fs = require("fs");
const path = require("path");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data-store");
const DB_FILE = path.join(DATA_DIR, "db.json");

// Interval SRS (menit) per box. Box 0 = baru/salah, box 5 = paling kuat.
const INTERVALS_MIN = [10, 1440, 4320, 10080, 20160, 43200]; // 10m, 1d, 3d, 7d, 14d, 30d
const WRONG_RETRY_MIN = 10;
const MAX_BOX = 5;

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify({ users: {} }, null, 2));
}

function readDb() {
  ensureDb();
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (e) {
    throw new Error("db.json rusak/tidak valid: " + e.message);
  }
}

function writeDb(db) {
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

// ---------- tanggal ----------
function dateStr(ms) {
  const d = new Date(ms);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function todayStr(ms) { return dateStr(ms === undefined ? Date.now() : ms); }
function dateDiffDays(a, b) {
  return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);
}

// ---------- normalisasi user (termasuk akun lama dari versi sebelumnya) ----------
function normalize(user) {
  user.streak = Object.assign({ count: 0, longest: 0, lastActiveDate: null, freezeDate: null }, user.streak || {});
  user.progress = user.progress || {};
  user.placement = user.placement || null;
  user.srs = user.srs || {};
  user.stats = user.stats || { total: { answers: 0, correct: 0 }, byLevel: {} };
  user.stats.total = user.stats.total || { answers: 0, correct: 0 };
  user.stats.byLevel = user.stats.byLevel || {};
  user.daily = user.daily || { date: null, answers: 0, goalMet: false };
  user.settings = Object.assign({ dailyGoal: 10, blur: true }, user.settings || {});
  return user;
}

function getUser(username) {
  const db = readDb();
  const u = db.users[username];
  return u ? normalize(u) : null;
}

function createUser(username, passwordHash) {
  const db = readDb();
  if (db.users[username]) throw new Error("Username sudah dipakai");
  db.users[username] = normalize({ username, passwordHash, createdAt: new Date().toISOString() });
  writeDb(db);
  return db.users[username];
}

// ---------- streak ----------
function freezeAvailable(s, today) {
  return !s.freezeDate || dateDiffDays(s.freezeDate, today) >= 7;
}

// Dipanggil sekali per hari, saat target harian tercapai.
function extendStreak(user, today) {
  const s = user.streak;
  if (s.lastActiveDate === today) return;
  if (!s.lastActiveDate) {
    s.count = 1;
  } else {
    const gap = dateDiffDays(s.lastActiveDate, today);
    if (gap === 1) s.count += 1;
    else if (gap === 2 && freezeAvailable(s, today)) { s.count += 1; s.freezeDate = today; } // freeze otomatis
    else s.count = 1;
  }
  s.lastActiveDate = today;
  s.longest = Math.max(s.longest || 0, s.count);
}

// Streak yang ditampilkan (bisa sudah putus walau belum disentuh lagi).
function streakView(user, nowMs) {
  const s = user.streak;
  const today = todayStr(nowMs);
  let count = s.count || 0;
  if (!s.lastActiveDate) count = 0;
  else {
    const gap = dateDiffDays(s.lastActiveDate, today);
    if (gap >= 3 || (gap === 2 && !freezeAvailable(s, today))) count = 0;
  }
  return {
    count,
    longest: s.longest || 0,
    doneToday: s.lastActiveDate === today,
    freezeAvailable: freezeAvailable(s, today),
  };
}

// ---------- jawaban (SRS + statistik + target harian) ----------
function recordAnswer(username, { itemId, level, correct, noSrs }, nowMs) {
  const now = nowMs === undefined ? Date.now() : nowMs;
  const db = readDb();
  const user = db.users[username] && normalize(db.users[username]);
  if (!user) throw new Error("User tidak ditemukan");
  const today = todayStr(now);

  // statistik
  user.stats.total.answers += 1;
  if (correct) user.stats.total.correct += 1;
  const lv = (user.stats.byLevel[level] = user.stats.byLevel[level] || { answers: 0, correct: 0 });
  lv.answers += 1;
  if (correct) lv.correct += 1;

  // SRS (hanya jawaban pertama per sesi; pengulangan/latihan ekstra pakai noSrs=true)
  if (!noSrs) {
    const e = user.srs[itemId] || { box: 0, due: 0, seen: 0, correct: 0, lapses: 0 };
    e.seen += 1;
    if (correct) {
      e.correct += 1;
      e.box = Math.min(MAX_BOX, e.box + 1);
      e.due = now + INTERVALS_MIN[e.box] * 60000;
    } else {
      e.lapses += 1;
      e.box = Math.max(0, e.box - 2);
      e.due = now + WRONG_RETRY_MIN * 60000;
    }
    user.srs[itemId] = e;
  }

  // target harian -> streak
  if (user.daily.date !== today) user.daily = { date: today, answers: 0, goalMet: false };
  user.daily.answers += 1;
  if (!user.daily.goalMet && user.daily.answers >= user.settings.dailyGoal) {
    user.daily.goalMet = true;
    extendStreak(user, today);
  }

  db.users[username] = user;
  writeDb(db);
  return user;
}

function setSettings(username, { dailyGoal, blur }) {
  const db = readDb();
  const user = db.users[username] && normalize(db.users[username]);
  if (!user) throw new Error("User tidak ditemukan");
  if (Number.isInteger(dailyGoal) && dailyGoal >= 1 && dailyGoal <= 500) user.settings.dailyGoal = dailyGoal;
  if (typeof blur === "boolean") user.settings.blur = blur;
  const today = todayStr();
  if (user.daily.date === today && !user.daily.goalMet && user.daily.answers >= user.settings.dailyGoal) {
    user.daily.goalMet = true;
    extendStreak(user, today);
  }
  db.users[username] = user;
  writeDb(db);
  return user;
}

function setPlacement(username, result) {
  const db = readDb();
  const user = db.users[username] && normalize(db.users[username]);
  if (!user) throw new Error("User tidak ditemukan");
  user.placement = result;
  db.users[username] = user;
  writeDb(db);
  return user;
}

function publicUser(user, nowMs) {
  if (!user) return null;
  const today = todayStr(nowMs);
  const daily = user.daily.date === today ? user.daily : { date: today, answers: 0, goalMet: false };
  return {
    username: user.username,
    createdAt: user.createdAt,
    streak: streakView(user, nowMs),
    daily: { answers: daily.answers, goal: user.settings.dailyGoal, goalMet: !!daily.goalMet },
    settings: user.settings,
    stats: user.stats,
    srs: user.srs,
    placement: user.placement,
  };
}

module.exports = {
  getUser, createUser, recordAnswer, setSettings, setPlacement, publicUser,
  todayStr, INTERVALS_MIN,
};
