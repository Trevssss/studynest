/* Contributor question bank.
   Roles and the review workflow are enforced here, on the server, not in the UI. */
"use strict";
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const SUBJECT_IDS = ["english", "math", "physics", "chemistry", "biology", "agriculture", "computer", "geography",
  "further-math", "tech-drawing", "food-nutrition", "home-econ", "phe", "economics", "commerce", "accounting",
  "marketing", "data-processing", "bookkeeping", "insurance", "government", "history", "crs", "irs", "civic",
  "music", "art", "literature", "hausa", "igbo", "yoruba", "french", "arabic"];
const EXAMS = ["jamb", "waec", "neco", "postutme", "university"];
const ROLES = ["contributor", "reviewer", "admin"];

function createBank(opts) {
  const dataDir = opts.dataDir;
  const dbFile = path.join(dataDir, "bank.json");
  const uploadDir = path.join(dataDir, "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });

  let db;
  try { db = JSON.parse(fs.readFileSync(dbFile, "utf8")); }
  catch (e) { db = { users: [], invites: [], sessions: [], questions: [], reports: [], audit: [] }; save(); }

  function save() {
    fs.mkdirSync(dataDir, { recursive: true });
    const tmp = dbFile + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
    fs.renameSync(tmp, dbFile);
  }
  const uid = (p) => p + "_" + crypto.randomBytes(6).toString("hex");
  const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
  const now = () => Date.now();
  const audit = (actor, action, target, meta) => {
    db.audit.unshift({ at: new Date().toISOString(), actor: actor ? actor.email : "system", action, target, meta: meta || null });
    if (db.audit.length > 500) db.audit.length = 500;
  };

  /* ---------- bootstrap admin invite (dev) ---------- */
  if (!db.users.some((u) => u.role === "admin") && !db.invites.some((i) => i.role === "admin" && !i.usedAt)) {
    const invite = { id: uid("inv"), token: crypto.randomBytes(12).toString("hex"), email: process.env.ADMIN_EMAIL || "owner@studynest.local", role: "admin", subjects: [], name: "Owner", createdAt: now(), expiresAt: now() + 30 * 86400000, usedAt: null };
    db.invites.push(invite);
    save();
    const link = "/#/bank/join/" + invite.token;
    console.log("\n  First admin invite: " + link + "\n  (email " + invite.email + ")\n");
    if (process.env.NODE_ENV !== "production") {
      try { fs.writeFileSync(path.join(dataDir, "bootstrap-admin.txt"), link + "\n"); } catch (e) {}
    }
  }

  /* ---------- helpers ---------- */
  function userFromReq(req) {
    const token = req.cookies["sn_session"];
    if (!token) return null;
    const h = sha(token);
    const session = db.sessions.find((s) => s.tokenHash === h && s.expiresAt > now());
    if (!session) return null;
    return db.users.find((u) => u.id === session.userId && u.status !== "removed") || null;
  }
  function requireUser(req) {
    const u = userFromReq(req);
    if (!u) throw httpError(401, "Sign in with an invite link first");
    return u;
  }
  function requireRole(req, roles) {
    const u = requireUser(req);
    if (roles.indexOf(u.role) < 0) throw httpError(403, "Your role (" + u.role + ") cannot do that");
    return u;
  }
  function httpError(status, message) { const e = new Error(message); e.status = status; return e; }

  function publicQuestion(q, forReview, viewer) {
    const out = {
      id: q.id, authorId: q.authorId, authorName: q.authorName, exam: q.exam, subject: q.subject, topic: q.topic,
      question: q.question, options: q.options, difficulty: q.difficulty, image: q.image || null,
      status: q.status, createdAt: q.createdAt, updatedAt: q.updatedAt, reviewComment: q.reviewComment || "",
      reportCount: q.reportCount || 0, warnings: q.warnings || []
    };
    const isOwn = viewer && q.authorId === viewer.id;
    const canSeeAnswer = !forReview || isOwn;
    if (canSeeAnswer) { out.answer = q.answer; out.explanation = q.explanation; }
    if (!forReview || isOwn) { out.reviewAnswer = q.reviewAnswer; out.reviewerId = q.reviewerId; }
    return out;
  }

  function duplicateWarnings(candidate, excludeId) {
    const words = (s) => new Set(String(s || "").toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter(Boolean));
    const a = words(candidate.question);
    const out = [];
    db.questions.forEach((q) => {
      if (q.id === excludeId || ["removed"].indexOf(q.status) >= 0) return;
      const b = words(q.question);
      let inter = 0; a.forEach((w) => { if (b.has(w)) inter++; });
      const union = a.size + b.size - inter;
      const score = union ? inter / union : 0;
      if (score >= 0.75) out.push({ id: q.id, score: Math.round(score * 100), status: q.status, subject: q.subject });
    });
    return out.sort((x, y) => y.score - x.score).slice(0, 3);
  }

  function validateQuestion(input) {
    const errors = [];
    const q = {
      exam: String(input.exam || ""), subject: String(input.subject || ""), topic: String(input.topic || "").trim(),
      question: String(input.question || "").trim(), options: Array.isArray(input.options) ? input.options.map((o) => String(o).trim()) : [],
      answer: Number(input.answer), explanation: String(input.explanation || "").trim(),
      difficulty: String(input.difficulty || "medium"), image: input.image || null
    };
    if (EXAMS.indexOf(q.exam) < 0) errors.push("exam must be one of " + EXAMS.join(", "));
    if (SUBJECT_IDS.indexOf(q.subject) < 0) errors.push("subject is not in the subject list");
    if (!q.topic) errors.push("topic is required (from the stored syllabus)");
    if (q.question.length < 10) errors.push("question is too short");
    if (q.options.length !== 4) errors.push("exactly four options are required");
    else if (q.options.some((o) => !o)) errors.push("every option needs text");
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) errors.push("answer must be 0-3 (A-D)");
    if (q.explanation.length < 5) errors.push("explanation is required");
    if (["easy", "medium", "hard"].indexOf(q.difficulty) < 0) errors.push("difficulty must be easy, medium or hard");
    if (q.image) {
      if (!q.image.description) errors.push("an image needs a description");
      if (!/^data:image\/(png|jpeg|webp);base64,/.test(String(q.image.dataUrl || ""))) errors.push("image must be a PNG, JPEG or WebP data URL");
      else if (String(q.image.dataUrl).length > 400000) errors.push("image is too large (max ~300 KB)");
    }
    return { errors, value: q };
  }

  function saveImage(image) {
    if (!image || !image.dataUrl) return null;
    const m = /^data:image\/(png|jpeg|webp);base64,(.+)$/.exec(image.dataUrl);
    if (!m) return null;
    const ext = m[1] === "jpeg" ? "jpg" : m[1];
    const name = uid("img") + "." + ext;
    fs.writeFileSync(path.join(uploadDir, name), Buffer.from(m[2], "base64"));
    return { path: "/uploads/" + name, description: String(image.description || "").slice(0, 300) };
  }

  function setCookie(res, token) {
    res.setHeader("Set-Cookie", "sn_session=" + token + "; HttpOnly; SameSite=Lax; Path=/; Max-Age=" + (7 * 24 * 3600));
  }

  function csvEscape(v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }

  /* ---------- request router ---------- */
  async function handle(req, res, url, body) {
    const method = req.method;
    const p = url.pathname.replace(/^\/api\/bank\/?/, "").split("/").filter(Boolean);
    const me = () => userFromReq(req);
    const json = (status, obj) => { res.writeHead(status, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };

    try {
      /* --- join / session --- */
      if (method === "POST" && p[0] === "join") {
        const token = String(body.token || "").trim();
        const invite = db.invites.find((i) => i.token === token);
        if (!invite || invite.usedAt) throw httpError(400, "This invite link is invalid or already used");
        if (invite.expiresAt < now()) throw httpError(400, "This invite has expired. Ask the admin for a new one.");
        const email = String(body.email || "").trim().toLowerCase();
        if (email !== String(invite.email).toLowerCase()) throw httpError(403, "Use the email address the invite was sent to");
        const name = String(body.name || invite.name || "").trim();
        if (name.length < 2) throw httpError(400, "Your name is required");
        if (!body.guardianConsent && body.under18) throw httpError(400, "Under-18 contributors need a parent or guardian's permission");
        const user = { id: uid("usr"), name, email, role: invite.role, subjects: invite.subjects || [], guardianConsent: !!(body.guardianConsent || false), under18: !!body.under18, createdAt: now(), status: "active" };
        db.users.push(user);
        invite.usedAt = now();
        const token2 = crypto.randomBytes(32).toString("hex");
        db.sessions.push({ tokenHash: sha(token2), userId: user.id, expiresAt: now() + 7 * 86400000 });
        save();
        audit(user, "join", user.id);
        setCookie(res, token2);
        return json(200, { user });
      }
      if (method === "GET" && p[0] === "me") return json(200, { user: me() });
      if (method === "POST" && p[0] === "logout") {
        const token = req.cookies["sn_session"];
        if (token) { db.sessions = db.sessions.filter((s) => s.tokenHash !== sha(token)); save(); }
        res.setHeader("Set-Cookie", "sn_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
        return json(200, { ok: true });
      }

      /* --- admin: invites and users --- */
      if (p[0] === "invites" && method === "POST") {
        const admin = requireRole(req, ["admin"]);
        const email = String(body.email || "").trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw httpError(400, "A valid email is required");
        const role = String(body.role || "contributor");
        if (ROLES.indexOf(role) < 0) throw httpError(400, "role must be contributor, reviewer or admin");
        const subjects = Array.isArray(body.subjects) ? body.subjects.filter((s) => SUBJECT_IDS.indexOf(s) >= 0) : [];
        if (role === "reviewer" && !subjects.length) throw httpError(400, "Reviewers need at least one assigned subject");
        const invite = { id: uid("inv"), token: crypto.randomBytes(12).toString("hex"), email, role, subjects, name: String(body.name || ""), createdAt: now(), expiresAt: now() + 14 * 86400000, usedAt: null, createdBy: admin.id };
        db.invites.push(invite);
        save();
        audit(admin, "invite", invite.id, { email, role });
        return json(201, { invite, link: "/#/bank/join/" + invite.token });
      }
      if (p[0] === "invites" && method === "GET") {
        requireRole(req, ["admin"]);
        return json(200, { invites: db.invites.map((i) => ({ id: i.id, email: i.email, role: i.role, subjects: i.subjects, createdAt: i.createdAt, expiresAt: i.expiresAt, usedAt: i.usedAt, token: i.token })) });
      }
      if (p[0] === "invites" && p[1] && method === "DELETE") {
        const admin = requireRole(req, ["admin"]);
        db.invites = db.invites.filter((i) => i.id !== p[1]);
        save(); audit(admin, "invite-remove", p[1]);
        return json(200, { ok: true });
      }
      if (p[0] === "users" && method === "GET") {
        requireRole(req, ["admin"]);
        return json(200, { users: db.users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, subjects: u.subjects, status: u.status, createdAt: u.createdAt })) });
      }
      if (p[0] === "users" && p[1] && method === "DELETE") {
        const admin = requireRole(req, ["admin"]);
        const u = db.users.find((x) => x.id === p[1]);
        if (!u) throw httpError(404, "User not found");
        if (u.id === admin.id) throw httpError(400, "You cannot remove yourself");
        u.status = "removed";
        db.sessions = db.sessions.filter((s) => s.userId !== u.id);
        save(); audit(admin, "user-remove", u.id);
        return json(200, { ok: true });
      }

      /* --- questions --- */
      if (p[0] === "questions" && !p[1] && method === "GET") {
        const user = requireUser(req);
        const scope = String(url.searchParams.get("scope") || "mine");
        let list = db.questions;
        if (scope === "mine") list = list.filter((q) => q.authorId === user.id);
        else if (scope === "review") {
          if (["reviewer", "admin"].indexOf(user.role) < 0) throw httpError(403, "Only reviewers and admins can open the review queue");
          list = list.filter((q) => ["in_review", "reported"].indexOf(q.status) >= 0 && (user.role === "admin" || user.subjects.indexOf(q.subject) >= 0));
        } else if (scope === "publish") {
          if (user.role !== "admin") throw httpError(403, "Only admins can open the publish queue");
          list = list.filter((q) => q.status === "approved");
        } else if (scope === "all") {
          if (["reviewer", "admin"].indexOf(user.role) < 0) throw httpError(403, "Not allowed");
        } else throw httpError(400, "Unknown scope");
        const subject = url.searchParams.get("subject");
        if (subject) list = list.filter((q) => q.subject === subject);
        return json(200, { questions: list.map((q) => publicQuestion(q, scope === "review", user)) });
      }

      if (p[0] === "questions" && !p[1] && method === "POST") {
        const user = requireRole(req, ["contributor", "reviewer", "admin"]);
        const v = validateQuestion(body);
        if (v.errors.length) throw httpError(400, v.errors.join(" · "));
        if (body.confirmed !== true) throw httpError(400, "You must confirm you wrote this yourself and did not copy it");
        const image = saveImage(v.value.image);
        const warnings = duplicateWarnings(v.value);
        const q = Object.assign({}, v.value, {
          id: uid("q"), image, authorId: user.id, authorName: user.name, status: "draft",
          createdAt: now(), updatedAt: now(), reviewAnswer: null, reviewerId: null, reviewComment: "", reportCount: 0, warnings
        });
        db.questions.push(q);
        save(); audit(user, "create", q.id);
        return json(201, { question: publicQuestion(q, false, user), duplicates: warnings });
      }

      if (p[0] === "questions" && p[1] && method === "PUT") {
        const user = requireUser(req);
        const q = db.questions.find((x) => x.id === p[1]);
        if (!q) throw httpError(404, "Question not found");
        if (user.role !== "admin" && q.authorId !== user.id) throw httpError(403, "You can only edit your own questions");
        if (user.role !== "admin" && ["draft", "returned"].indexOf(q.status) < 0) throw httpError(403, "Only drafts or returned questions can be edited");
        const v = validateQuestion(Object.assign({}, q, body));
        if (v.errors.length) throw httpError(400, v.errors.join(" · "));
        const image = body.image && body.image.dataUrl ? saveImage(body.image) : q.image;
        Object.assign(q, v.value, { image, updatedAt: now(), warnings: duplicateWarnings(v.value, q.id) });
        if (body.confirmed !== true) throw httpError(400, "You must confirm the question is your own work");
        save(); audit(user, "edit", q.id);
        return json(200, { question: publicQuestion(q, false, user), duplicates: q.warnings });
      }

      if (p[0] === "questions" && p[1] && p[2] === "submit" && method === "POST") {
        const user = requireUser(req);
        const q = db.questions.find((x) => x.id === p[1]);
        if (!q) throw httpError(404, "Question not found");
        if (q.authorId !== user.id && user.role !== "admin") throw httpError(403, "You can only submit your own questions");
        if (["draft", "returned"].indexOf(q.status) < 0) throw httpError(400, "This question is not a draft");
        q.status = "in_review"; q.updatedAt = now();
        save(); audit(user, "submit", q.id);
        return json(200, { question: publicQuestion(q, false, user) });
      }

      if (p[0] === "questions" && p[1] && p[2] === "review" && method === "POST") {
        const user = requireRole(req, ["reviewer", "admin"]);
        const q = db.questions.find((x) => x.id === p[1]);
        if (!q) throw httpError(404, "Question not found");
        if (q.authorId === user.id) throw httpError(403, "You cannot review your own question");
        if (["in_review", "reported"].indexOf(q.status) < 0) throw httpError(400, "This question is not waiting for review");
        if (user.role === "reviewer" && user.subjects.indexOf(q.subject) < 0) throw httpError(403, "This subject is not assigned to you");
        const answer = Number(body.answer);
        if (!Number.isInteger(answer) || answer < 0 || answer > 3) throw httpError(400, "Pick the answer you believe is correct (A-D)");
        q.reviewAnswer = answer;
        q.reviewerId = user.id;
        q.reviewComment = String(body.comment || "").slice(0, 600);
        q.reviewedAt = now();
        if (answer === q.answer) { q.status = "approved"; }
        else { q.status = "returned"; q.reviewComment = (q.reviewComment || "Your answer differs from the reviewer's. Please check the question and explanation."); }
        save(); audit(user, "review:" + q.status, q.id, { answer });
        return json(200, { question: publicQuestion(q, false, user), outcome: q.status });
      }

      if (p[0] === "questions" && p[1] && p[2] === "publish" && method === "POST") {
        const admin = requireRole(req, ["admin"]);
        const q = db.questions.find((x) => x.id === p[1]);
        if (!q) throw httpError(404, "Question not found");
        if (q.status !== "approved") throw httpError(400, "Only approved questions can be published");
        q.status = "published"; q.publishedAt = now();
        save(); audit(admin, "publish", q.id);
        return json(200, { question: publicQuestion(q, false, admin) });
      }

      if (p[0] === "questions" && p[1] && p[2] === "remove" && method === "POST") {
        const admin = requireRole(req, ["admin"]);
        const q = db.questions.find((x) => x.id === p[1]);
        if (!q) throw httpError(404, "Question not found");
        q.status = "removed"; q.updatedAt = now();
        save(); audit(admin, "remove", q.id);
        return json(200, { ok: true });
      }

      if (p[0] === "questions" && p[1] && p[2] === "report" && method === "POST") {
        const q = db.questions.find((x) => x.id === p[1]);
        if (!q) throw httpError(404, "Question not found");
        const report = { id: uid("rep"), questionId: q.id, reason: String(body.reason || "other").slice(0, 60), message: String(body.message || "").slice(0, 800), at: now(), by: (me() || {}).email || "anonymous" };
        db.reports.unshift(report);
        q.reportCount = (q.reportCount || 0) + 1;
        if (q.status === "published") q.status = "reported";
        save(); audit(null, "report", q.id, { reason: report.reason });
        return json(201, { ok: true, report });
      }

      /* --- dashboard & backup --- */
      if (p[0] === "dashboard" && method === "GET") {
        const user = requireUser(req);
        const visible = user.role === "admin" || user.role === "reviewer" ? db.questions : db.questions.filter((q) => q.authorId === user.id);
        const bySubject = {};
        visible.forEach((q) => {
          const s = bySubject[q.subject] = bySubject[q.subject] || { published: 0, total: 0, inReview: 0, topics: {} };
          s.total++;
          if (q.status === "published") s.published++;
          if (["in_review", "reported"].indexOf(q.status) >= 0) s.inReview++;
          s.topics[q.topic] = (s.topics[q.topic] || 0) + (q.status === "published" ? 1 : 0);
        });
        const gaps = SUBJECT_IDS.map((sid) => {
          const s = bySubject[sid] || { published: 0 };
          return { subject: sid, published: s.published || 0 };
        }).filter((g) => g.published < 10);
        const contributors = {};
        db.questions.forEach((q) => { if (q.status === "published") contributors[q.authorName] = (contributors[q.authorName] || 0) + 1; });
        return json(200, {
          bySubject,
          gaps,
          waitingReview: db.questions.filter((q) => ["in_review", "reported"].indexOf(q.status) >= 0).length,
          contributors,
          totals: { questions: db.questions.length, published: db.questions.filter((q) => q.status === "published").length, users: db.users.length }
        });
      }
      if (p[0] === "backup.csv" && method === "GET") {
        requireRole(req, ["admin"]);
        const head = ["id", "exam", "subject", "topic", "question", "option_a", "option_b", "option_c", "option_d", "answer", "explanation", "difficulty", "status", "author", "published_at"];
        const rows = db.questions.map((q) => [q.id, q.exam, q.subject, q.topic, q.question, q.options[0], q.options[1], q.options[2], q.options[3], "ABCD"[q.answer], q.explanation, q.difficulty, q.status, q.authorName, q.publishedAt ? new Date(q.publishedAt).toISOString() : ""]);
        const csv = [head].concat(rows).map((r) => r.map(csvEscape).join(",")).join("\n");
        res.writeHead(200, { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="studynest-bank.csv"' });
        return res.end(csv);
      }

      /* --- CSV import (already parsed to rows by the client) --- */
      if (p[0] === "import" && method === "POST") {
        const user = requireRole(req, ["contributor", "reviewer", "admin"]);
        if (body.confirmed !== true) throw httpError(400, "You must confirm the questions are your own original work");
        const rows = Array.isArray(body.rows) ? body.rows : [];
        if (!rows.length) throw httpError(400, "No rows to import");
        if (rows.length > 50) throw httpError(400, "Import at most 50 rows at a time");
        const errors = [], created = [];
        rows.forEach((row, i) => {
          const v = validateQuestion(row);
          if (v.errors.length) { errors.push({ row: i + 2, message: v.errors.join(" · ") }); return; }
          const q = Object.assign({}, v.value, { id: uid("q"), image: null, authorId: user.id, authorName: user.name, status: "draft", createdAt: now(), updatedAt: now(), reviewAnswer: null, reviewerId: null, reviewComment: "", reportCount: 0, warnings: duplicateWarnings(v.value) });
          db.questions.push(q); created.push(q.id);
        });
        save(); audit(user, "import", null, { created: created.length, errors: errors.length });
        return json(200, { created: created.length, errors });
      }

      throw httpError(404, "Bank route not found");
    } catch (e) {
      return json(e.status || 500, { error: e.message || "Server error" });
    }
  }

  return { handle, userFromReq, dataDir: uploadDir };
}

module.exports = { createBank, SUBJECT_IDS, EXAMS, ROLES };
