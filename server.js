#!/usr/bin/env node
/* StudyNest server: static app + provider proxy + contributor bank.
   Run: node server.js     (see .env.example for settings)
   Zero dependencies. */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const { getQuestions, cfg } = require("./server/providers");
const { createBank } = require("./server/bank");

/* Minimal .env loader (KEY=value lines). Existing environment wins. */
(function loadEnv() {
  try {
    const text = fs.readFileSync(path.join(__dirname, ".env"), "utf8");
    text.split(/\r?\n/).forEach((line) => {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    });
  } catch (e) {}
})();

const root = __dirname;
const port = Number(process.env.PORT || 8787);
const dataDir = process.env.DATA_DIR || path.join(root, "data");
const bank = createBank({ dataDir });

const mime = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".md": "text/markdown; charset=utf-8", ".csv": "text/csv; charset=utf-8"
};

/* ---------- rate limiting (token bucket per IP) ---------- */
const buckets = new Map();
function limited(ip, name, max, windowMs) {
  const key = ip + "|" + name;
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || now - b.start > windowMs) { b = { start: now, count: 0 }; buckets.set(key, b); }
  b.count++;
  return b.count > max;
}
let globalProviderCount = 0, globalProviderStart = Date.now();
function providerGlobalLimit() {
  const now = Date.now();
  if (now - globalProviderStart > 3600000) { globalProviderStart = now; globalProviderCount = 0; }
  globalProviderCount++;
  return globalProviderCount > 40; /* credit guard: 40 provider calls per hour */
}

function ipOf(req) {
  const fwd = req.headers["x-forwarded-for"];
  return (fwd ? String(fwd).split(",")[0].trim() : req.socket.remoteAddress) || "local";
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) { reject(Object.assign(new Error("Request body too large"), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
      catch (e) { reject(Object.assign(new Error("Invalid JSON body"), { status: 400 })); }
    });
    req.on("error", reject);
  });
}

function cookies(req) {
  const out = {};
  String(req.headers.cookie || "").split(";").forEach((p) => {
    const i = p.indexOf("=");
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

function sendJson(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
}

function securityHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
}

/* Known reports from students (no question content is stored). */
function saveReport(entry) {
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.appendFileSync(path.join(dataDir, "reports.jsonl"), JSON.stringify(entry) + "\n");
  } catch (e) { return false; }
  return true;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const ip = ipOf(req);
  req.cookies = cookies(req);
  securityHeaders(res);

  try {
    /* ---------- API: provider questions ---------- */
    if (url.pathname === "/api/questions" && req.method === "POST") {
      if (limited(ip, "questions", 10, 60000)) return sendJson(res, 429, { ok: false, error: "Slow down: 10 requests per minute" });
      if (providerGlobalLimit()) return sendJson(res, 429, { ok: false, error: "Hourly provider limit reached. Try again later." });
      const body = await readBody(req, 64 * 1024);
      const result = await getQuestions({ exam: body.exam, subject: body.subject, year: body.year, count: body.count });
      res.setHeader("Cache-Control", "no-store");
      return sendJson(res, result.ok ? 200 : 502, result);
    }

    /* ---------- API: report a question ---------- */
    if (url.pathname === "/api/report" && req.method === "POST") {
      if (limited(ip, "report", 20, 60000)) return sendJson(res, 429, { error: "Too many reports" });
      const body = await readBody(req, 16 * 1024);
      const entry = { at: new Date().toISOString(), provider: String(body.provider || "local").slice(0, 30), questionId: String(body.questionId || "").slice(0, 80), reason: String(body.reason || "other").slice(0, 60), message: String(body.message || "").slice(0, 800) };
      if (!entry.questionId) return sendJson(res, 400, { error: "questionId is required" });
      saveReport(entry);
      return sendJson(res, 201, { ok: true, message: "Report received. Thank you." });
    }

    /* ---------- API: contributor bank ---------- */
    if (url.pathname.startsWith("/api/bank")) {
      if (url.pathname.endsWith("/join") && limited(ip, "join", 10, 60000)) return sendJson(res, 429, { error: "Too many join attempts" });
      const body = req.method === "POST" || req.method === "PUT" ? await readBody(req, 1024 * 1024) : {};
      return await bank.handle(req, res, url, body);
    }

    /* ---------- uploaded images ---------- */
    if (url.pathname.startsWith("/uploads/") && req.method === "GET") {
      const name = path.basename(url.pathname);
      const file = path.join(bank.dataDir, name);
      if (!fs.existsSync(file)) { res.writeHead(404); return res.end("Not found"); }
      res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream", "Cache-Control": "private, max-age=3600" });
      return fs.createReadStream(file).pipe(res);
    }

    /* ---------- static app ---------- */
    if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end("Method not allowed"); }
    let rel = decodeURIComponent(url.pathname);
    if (rel === "/") rel = "/index.html";
    const file = path.resolve(root, "." + rel);
    if (!file.startsWith(root + path.sep) && file !== path.join(root, "index.html")) { res.writeHead(403); return res.end("Forbidden"); }
    /* never serve server-side files or secrets as static assets */
    const blocked = [path.join(root, "server"), path.join(root, "data"), path.join(root, ".env"), path.join(root, "tools")];
    if (blocked.some((b) => file === b || file.startsWith(b + path.sep))) { res.writeHead(404); return res.end("Not found"); }

    fs.stat(file, (err, st) => {
      if (!err && st.isDirectory()) file = path.join(file, "index.html");
      fs.readFile(file, (e, buf) => {
        if (e) {
          const nf = path.join(root, "404.html");
          return fs.readFile(nf, (e2, html) => {
            res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
            res.end(e2 ? "Not found" : html);
          });
        }
        res.writeHead(200, { "Content-Type": mime[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-cache" });
        res.end(buf);
      });
    });
  } catch (e) {
    sendJson(res, e.status || 500, { error: e.message || "Server error" });
  }
});

server.listen(port, "127.0.0.1", () => {
  const c = cfg();
  console.log(`StudyNest server: http://localhost:${port}`);
  console.log(`  SDASH_MODE=${c.sdashMode}${c.production ? " (production)" : " (development)"}`);
  console.log(`  ALOC key: ${c.alocKey ? "set" : "missing"} · Sdash key: ${c.sdashKey ? "set" : "missing"}`);
});
