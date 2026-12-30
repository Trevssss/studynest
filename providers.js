/* Question providers.
   One entry point: getQuestions({ exam, subject, year, count }).
   Keys stay in the server environment. No retries, no bulk downloads. */
"use strict";
const fs = require("fs");
const path = require("path");

const ALOC_BASE = "https://dev.aloc.com.ng/api/v1";
const SDASH_BASE = "https://sdashapi.com/api";

/* Subject slugs differ per provider. */
const SUBJECTS = {
  english: { aloc: "english language", sdash: "english" },
  math: { aloc: "mathematics", sdash: "mathematics" },
  physics: { aloc: "physics", sdash: "physics" },
  chemistry: { aloc: "chemistry", sdash: "chemistry" },
  biology: { aloc: "biology", sdash: "biology" },
  economics: { aloc: "economics", sdash: "economics" },
  government: { aloc: "government", sdash: "government" },
  commerce: { aloc: "commerce", sdash: "commerce" },
  accounting: { aloc: "principles of accounts", sdash: "accounting" },
  geography: { aloc: "geography", sdash: "geography" },
  literature: { aloc: "literature in english", sdash: "englishlit" },
  history: { aloc: "history", sdash: "history" },
  crs: { aloc: "christian religious studies", sdash: "crk" },
  irs: { aloc: "islamic studies", sdash: "irk" },
  agriculture: { aloc: "agricultural science", sdash: "agriculture" },
  computer: { aloc: "computer studies", sdash: "computer" },
  hausa: { aloc: "hausa", sdash: "hausa" },
  igbo: { aloc: "igbo", sdash: "igbo" },
  yoruba: { aloc: "yoruba", sdash: "yoruba" },
  french: { aloc: "french", sdash: null },
  arabic: { aloc: "arabic", sdash: null },
  "home-econ": { aloc: "home economics", sdash: "homeeconomics" },
  music: { aloc: "music", sdash: "music" },
  art: { aloc: "art", sdash: "fineart" },
  phe: { aloc: "physical and health education", sdash: null }
};
const EXAM_ALOC = { jamb: "jamb", waec: "waec", neco: "neco", postutme: "post_utme" };
const EXAM_SDASH = { jamb: "utme", waec: "wassce", neco: "neco", postutme: "post-utme" };

const cfg = () => ({
  alocKey: process.env.ALOC_API_KEY || "",
  sdashKey: process.env.SDASH_API_KEY || "",
  sdashMode: (process.env.SDASH_MODE || "off").toLowerCase(),
  production: process.env.NODE_ENV === "production",
  fixtures: process.env.NODE_ENV !== "production" ? (process.env.PROVIDER_FIXTURES || "") : "",
  dataDir: process.env.DATA_DIR || path.join(__dirname, "..", "data")
});

/* Fixtures are development-only. "1" means both providers, otherwise a
   comma-separated list such as "sdash". */
function fixtureFor(provider) {
  const f = cfg().fixtures;
  return f === "1" || f.split(",").map((x) => x.trim()).indexOf(provider) >= 0;
}

/* Sandbox is a development-only allowance on the server. */
function sdashAllowed() {
  const c = cfg();
  if (!c.sdashKey || c.sdashMode === "off") return false;
  if (c.sdashMode === "sandbox") return !c.production;
  return c.sdashMode === "paid";
}
function sdashSandbox() { return cfg().sdashMode === "sandbox"; }

function logCall(entry) {
  try {
    const c = cfg();
    fs.mkdirSync(c.dataDir, { recursive: true });
    fs.appendFileSync(path.join(c.dataDir, "provider-log.jsonl"), JSON.stringify(Object.assign({ at: new Date().toISOString() }, entry)) + "\n");
  } catch (e) { /* logging must never break a request */ }
}

function normalizeText(s) {
  return String(s || "").toLowerCase().replace(/\s+/g, " ").replace(/[^\p{L}\p{N} ]/gu, "").trim();
}
function letterToIndex(letter, keys) {
  const i = keys.indexOf(String(letter || "").toLowerCase());
  return i;
}
function optionsFromObject(obj, keepEmpty) {
  const keys = Object.keys(obj || {}).sort();
  return keys.map((k) => ({ key: k, value: obj[k] }))
    .filter((o) => keepEmpty || String(o.value || "").trim())
    .map((o) => String(o.value).trim());
}

/* ALOC L1 adapter. Docs: GET /api/v1/questions (X-API-Key). */
async function callAloc(opts, timeoutMs) {
  const c = cfg();
  const subject = (SUBJECTS[opts.subject] || {}).aloc;
  const examType = EXAM_ALOC[opts.exam];
  if (!subject) throw new Error("ALOC does not list that subject here");
  if (!examType) throw new Error("ALOC does not list that exam here");
  if (fixtureFor("aloc")) {
    const doc = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "aloc.json"), "utf8"));
    return { provider: "aloc", doc, creditsUsed: 1 };
  }
  if (!c.alocKey) throw new Error("ALOC_API_KEY is not set");

  const limit = Math.min(Math.max(1, opts.count), 15);
  const qs = new URLSearchParams({ subject, examType, limit: String(limit) });
  if (opts.year) qs.set("year", String(opts.year));

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${ALOC_BASE}/questions?${qs}`, { headers: { "X-API-Key": c.alocKey, Accept: "application/json" }, signal: ctrl.signal });
    const text = await res.text();
    if (!res.ok) throw new Error(`ALOC HTTP ${res.status}: ${text.slice(0, 180)}`);
    return { provider: "aloc", doc: JSON.parse(text), creditsUsed: 1 };
  } finally { clearTimeout(timer); }
}

/* SdashAPI V1 adapter. Docs: GET /api/v1/q (AccessToken header). */
async function callSdash(opts, timeoutMs) {
  const c = cfg();
  if (!sdashAllowed()) throw new Error("SdashAPI is not permitted in this environment");
  const subject = (SUBJECTS[opts.subject] || {}).sdash;
  const type = EXAM_SDASH[opts.exam];
  if (!subject) throw new Error("SdashAPI does not list that subject here");
  if (!type) throw new Error("SdashAPI does not list that exam here");
  if (sdashSandbox() && ["jamb", "waec"].indexOf(opts.exam) < 0) throw new Error("The sandbox key only covers JAMB and WAEC");

  const limit = Math.min(Math.max(1, opts.count), 20);
  const qs = new URLSearchParams({ subject, type, limit: String(limit) });
  if (opts.year) qs.set("year", String(opts.year));

  if (fixtureFor("sdash")) {
    const doc = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "sdash.json"), "utf8"));
    return { provider: "sdash", doc, creditsUsed: 1 };
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${SDASH_BASE}/v1/q?${qs}`, { headers: { AccessToken: c.sdashKey, Accept: "application/json" }, signal: ctrl.signal });
    const text = await res.text();
    if (!res.ok) throw new Error(`SdashAPI HTTP ${res.status}: ${text.slice(0, 180)}`);
    return { provider: "sdash", doc: JSON.parse(text), creditsUsed: 1 };
  } finally { clearTimeout(timer); }
}

/* Both payloads → one shape. */
function normalizeAloc(doc) {
  return (doc.data || []).map((q) => {
    const options = optionsFromObject(q.options, true);
    const keys = Object.keys(q.options || {}).sort();
    return {
      provider: "aloc", providerQuestionId: String(q.id),
      exam: q.examType || "", subject: q.subject || "", topic: "General",
      year: q.year || null, question: q.text || "",
      options, answer: letterToIndex(q.correctAnswer, keys),
      explanation: "", source: "ALOC", sandbox: false
    };
  });
}
function normalizeSdash(doc) {
  return (doc.data || []).map((q) => {
    const keys = Object.keys(q.option || {}).sort();
    const options = optionsFromObject(q.option, false);
    return {
      provider: "sdash", providerQuestionId: String(q.id),
      exam: String(q.examtype || "").toLowerCase(), subject: q.subject_slug || q.subject || "",
      topic: (q.metadata && q.metadata.topic) || "General",
      year: q.examyear ? Number(q.examyear) : null,
      question: q.question || "",
      options, answer: letterToIndex(q.answer, keys),
      explanation: q.solution || "",
      source: "SdashAPI", sandbox: sdashSandbox()
    };
  });
}

/* In-memory only. Never persisted. Disabled for sandbox responses. */
const memory = new Map();
const cache = new Map();
const CACHE_TTL = 10 * 60 * 1000;

async function getQuestions(opts, options) {
  opts = opts || {};
  options = options || {};
  const exam = String(opts.exam || "jamb").toLowerCase();
  const subject = String(opts.subject || "");
  const year = opts.year ? Number(opts.year) : null;
  const count = Math.max(1, Math.min(Number(opts.count) || 5, 10));
  if (!SUBJECTS[subject]) return { ok: false, error: "Unknown subject", warnings: [] };

  const c = cfg();
  const cacheKey = [exam, subject, year || "any", count].join("|");
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_TTL) {
    return { ok: true, provider: hit.provider, questions: hit.questions, meta: { cached: true, requested: count, returned: hit.questions.length, warnings: hit.warnings, sandbox: hit.sandbox } };
  }

  const warnings = [];
  const flagged = [];
  const attempts = [];
  const started = Date.now();
  const timeout = options.timeoutMs || 12000;

  const order = ["aloc"].concat(sdashAllowed() ? ["sdash"] : []);
  let chosen = null, normalized = [];

  for (const provider of order) {
    try {
      const res = provider === "aloc" ? await callAloc({ exam, subject, year, count }, timeout) : await callSdash({ exam, subject, year, count }, timeout);
      const qs = (provider === "aloc" ? normalizeAloc(res.doc) : normalizeSdash(res.doc))
        .filter((q) => q.question && q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length);
      logCall({ provider, exam, subject, year, count, status: "ok", returned: qs.length, sandbox: provider === "sdash" && sdashSandbox() });
      attempts.push({ provider, returned: qs.length });
      if (qs.length) { chosen = provider; normalized = qs; break; }
      warnings.push(provider + " returned no questions");
    } catch (e) {
      logCall({ provider, exam, subject, year, count, status: "error", error: String(e.message).slice(0, 200), sandbox: provider === "sdash" && sdashSandbox() });
      attempts.push({ provider, error: e.message });
      warnings.push(provider + ": " + e.message);
    }
  }

  if (!chosen) return { ok: false, error: "No provider returned questions", warnings, attempts };

  const sandbox = chosen === "sdash" && sdashSandbox();
  const out = [];
  const seenFp = new Map();
  for (const q of normalized) {
    const fp = normalizeText(q.question);
    if (!fp) continue;
    const answerText = normalizeText(q.options[q.answer]);
    if (seenFp.has(fp)) {
      const prev = seenFp.get(fp);
      if (prev.answerText !== answerText) { flagged.push({ fingerprint: fp.slice(0, 12), reason: "answers disagree" }); continue; }
      continue;
    }
    /* Cross-request disagreement check (skipped entirely for sandbox). */
    if (!sandbox) {
      const prior = memory.get(fp);
      if (prior && prior.answerText !== answerText) { flagged.push({ fingerprint: fp.slice(0, 12), reason: "answers disagree with a previously fetched copy" }); continue; }
    }
    seenFp.set(fp, { answerText: answerText, provider: q.provider });
    out.push(q);
    if (out.length >= count) break;
  }
  if (!sandbox) {
    seenFp.forEach((v, fp) => { if (!memory.has(fp)) memory.set(fp, v); });
  }
  if (!sandbox) cache.set(cacheKey, { at: Date.now(), provider: chosen, questions: out, warnings, sandbox });
  if (flagged.length) warnings.push(flagged.length + " duplicate question(s) hidden because the answers disagreed");

  return {
    ok: true, provider: chosen, questions: out,
    meta: {
      cached: false, requested: count, returned: out.length, warnings,
      sandbox, durationMs: Date.now() - started, mode: c.sdashMode,
      note: sandbox ? "Sandbox data: development only. Not stored." : "Answers come from the provider and may contain errors. Report them."
    }
  };
}

module.exports = { getQuestions, sdashAllowed, sdashSandbox, cfg };
