/* UNIE server: static site + small JSON API backed by SQLite (node:sqlite).
   No dependencies. Start with: npm start (or node server.js).

   Environment variables:
     PORT         port to listen on (default 3000)
     HOST         interface to bind (default 0.0.0.0)
     ADMIN_TOKEN  optional secret that unlocks deletions and the applications list
*/
"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
const CATS = ["sport", "culture", "academic", "social", "wellbeing", "other"];
const MAX_BODY = 64 * 1024;

fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, "unie.db"));
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS people (
    uid TEXT PRIMARY KEY,
    rating INTEGER,
    ideas TEXT NOT NULL DEFAULT '[]',
    ts INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS ideas (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    cat TEXT NOT NULL,
    ts INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS feedback (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT '',
    cat TEXT NOT NULL,
    text TEXT NOT NULL,
    ts INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS signups (
    uid TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    cls TEXT NOT NULL,
    phone TEXT NOT NULL,
    why TEXT NOT NULL DEFAULT '',
    ts INTEGER NOT NULL
  );
`);

/* ---------- helpers ---------- */

function bad(msg) {
  const e = new Error(msg);
  e.status = 400;
  return e;
}

function send(res, code, obj) {
  const body = obj === undefined ? "" : JSON.stringify(obj);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(bad("corps trop volumineux")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {}); }
      catch (e) { reject(bad("JSON invalide")); }
    });
    req.on("error", reject);
  });
}

function str(v, min, max) {
  const s = String(v == null ? "" : v).trim();
  if (s.length < min) throw bad("champ trop court");
  return s.slice(0, max);
}

function catOf(v) { return CATS.includes(v) ? v : "other"; }

function parseIdeas(v) {
  try {
    const a = JSON.parse(v);
    return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
  } catch (e) { return []; }
}

function isAdmin(req) {
  if (!ADMIN_TOKEN) return false;
  const got = String(req.headers["x-admin-token"] || "");
  if (!got || got.length !== ADMIN_TOKEN.length) return false;
  try { return crypto.timingSafeEqual(Buffer.from(got), Buffer.from(ADMIN_TOKEN)); }
  catch (e) { return false; }
}

/* ---------- API ---------- */

async function apiRoute(req, res, pathname, url) {
  const method = req.method;
  let m;

  if (method === "GET" && pathname === "/api/health") {
    return send(res, 200, { ok: true });
  }

  if (method === "GET" && pathname === "/api/state") {
    const need = new Set(String(url.searchParams.get("need") || "").split(",").filter(Boolean));
    const uid = String(url.searchParams.get("uid") || "").slice(0, 80);
    const admin = isAdmin(req);
    const out = { canWrite: true, isAdmin: admin };
    if (need.has("ideas")) {
      out.ideas = db.prepare("SELECT id, title, cat, ts FROM ideas ORDER BY ts DESC LIMIT 200").all();
    }
    if (need.has("feedback")) {
      out.feedback = db.prepare("SELECT id, name, cat, text, ts FROM feedback ORDER BY ts DESC LIMIT 100").all();
    }
    if (need.has("people")) {
      const rows = db.prepare("SELECT uid, rating, ideas FROM people").all();
      out.people = {};
      for (const r of rows) out.people[r.uid] = { rating: r.rating, ideas: parseIdeas(r.ideas) };
    }
    if (need.has("signups")) {
      const rows = admin
        ? db.prepare("SELECT uid, name, cls, phone, why, ts FROM signups ORDER BY ts DESC").all()
        : (uid ? db.prepare("SELECT uid, name, cls, phone, why, ts FROM signups WHERE uid = ?").all(uid) : []);
      out.signups = rows.map((r) => ({ id: r.uid, name: r.name, cls: r.cls, phone: r.phone, why: r.why, ts: r.ts }));
    }
    return send(res, 200, out);
  }

  if (method === "POST" && (m = /^\/api\/people\/([A-Za-z0-9_-]{1,80})$/.exec(pathname))) {
    const uid = m[1];
    const body = await readJson(req);
    const rating = body.rating == null ? null : Number(body.rating);
    if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) throw bad("note invalide");
    const ideas = Array.isArray(body.ideas)
      ? body.ideas.filter((x) => typeof x === "string").slice(0, 500).map((x) => x.slice(0, 100))
      : [];
    db.prepare(
      "INSERT INTO people (uid, rating, ideas, ts) VALUES (?, ?, ?, ?) " +
      "ON CONFLICT(uid) DO UPDATE SET rating = excluded.rating, ideas = excluded.ideas, ts = excluded.ts"
    ).run(uid, rating, JSON.stringify(ideas), Date.now());
    return send(res, 200, { ok: true });
  }

  if (method === "POST" && pathname === "/api/ideas") {
    const body = await readJson(req);
    const title = str(body.title, 3, 100);
    const cat = catOf(body.cat);
    const id = crypto.randomUUID();
    const ts = Date.now();
    db.prepare("INSERT INTO ideas (id, title, cat, ts) VALUES (?, ?, ?, ?)").run(id, title, cat, ts);
    return send(res, 201, { id, title, cat, ts });
  }

  if (method === "DELETE" && (m = /^\/api\/ideas\/([A-Za-z0-9_-]{1,80})$/.exec(pathname))) {
    if (!isAdmin(req)) return send(res, 403, { error: "refusé" });
    db.prepare("DELETE FROM ideas WHERE id = ?").run(m[1]);
    return send(res, 204);
  }

  if (method === "POST" && pathname === "/api/feedback") {
    const body = await readJson(req);
    const text = str(body.text, 5, 500);
    const name = String(body.name == null ? "" : body.name).trim().slice(0, 40);
    const cat = catOf(body.cat);
    const id = crypto.randomUUID();
    const ts = Date.now();
    db.prepare("INSERT INTO feedback (id, name, cat, text, ts) VALUES (?, ?, ?, ?, ?)").run(id, name, cat, text, ts);
    return send(res, 201, { id, name, cat, text, ts });
  }

  if (method === "DELETE" && (m = /^\/api\/feedback\/([A-Za-z0-9_-]{1,80})$/.exec(pathname))) {
    if (!isAdmin(req)) return send(res, 403, { error: "refusé" });
    db.prepare("DELETE FROM feedback WHERE id = ?").run(m[1]);
    return send(res, 204);
  }

  if (method === "POST" && (m = /^\/api\/signups\/([A-Za-z0-9_-]{1,80})$/.exec(pathname))) {
    const uid = m[1];
    const body = await readJson(req);
    const name = str(body.name, 3, 60);
    const cls = str(body.cls, 1, 60);
    const phone = str(body.phone, 6, 20);
    if (phone.replace(/\D/g, "").length < 6) throw bad("téléphone invalide");
    const why = String(body.why == null ? "" : body.why).trim().slice(0, 300);
    const ts = Date.now();
    db.prepare(
      "INSERT INTO signups (uid, name, cls, phone, why, ts) VALUES (?, ?, ?, ?, ?, ?) " +
      "ON CONFLICT(uid) DO UPDATE SET name = excluded.name, cls = excluded.cls, phone = excluded.phone, why = excluded.why, ts = excluded.ts"
    ).run(uid, name, cls, phone, why, ts);
    return send(res, 200, { id: uid, name, cls, phone, why, ts });
  }

  return send(res, 404, { error: "route inconnue" });
}

/* ---------- static files ---------- */

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json"
};

function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === "/" || rel === "") rel = "/index.html";
  const file = path.resolve(ROOT, "." + rel);
  const blocked = file !== ROOT && !file.startsWith(ROOT + path.sep);
  const internal = file === path.join(ROOT, "server.js") ||
    file === path.join(ROOT, "package.json") ||
    file.startsWith(DATA_DIR + path.sep);
  if (blocked || internal) return send(res, 404, { error: "introuvable" });
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, { error: "introuvable" });
    const type = MIME[path.extname(file).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": type,
      "Content-Length": buf.length,
      "X-Content-Type-Options": "nosniff"
    });
    res.end(req.method === "HEAD" ? undefined : buf);
  });
}

/* ---------- server ---------- */

const server = http.createServer(async (req, res) => {
  let url;
  try { url = new URL(req.url, "http://" + (req.headers.host || "localhost")); }
  catch (e) { return send(res, 400, { error: "URL invalide" }); }
  try {
    if (url.pathname.startsWith("/api/")) return await apiRoute(req, res, url.pathname, url);
    if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error: "méthode non autorisée" });
    return serveStatic(req, res, url.pathname);
  } catch (err) {
    const code = err.status || 500;
    if (code === 500) console.error(err);
    send(res, code, { error: err.status ? err.message : "erreur serveur" });
  }
});

server.listen(PORT, HOST, () => {
  console.log("UNIE en écoute sur http://localhost:" + PORT);
  if (ADMIN_TOKEN) console.log("Accès admin : ouvrez join.html?admin=" + ADMIN_TOKEN);
  else console.log("Astuce : définissez ADMIN_TOKEN pour activer la modération et la liste des candidatures.");
});
